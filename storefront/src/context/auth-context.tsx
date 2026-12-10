"use client"

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react"
import type { HttpTypes } from "@medusajs/types"
import { sdk } from "@/lib/medusa"

type Result = { ok: boolean; error?: string }

interface RegisterInput {
  email: string
  password: string
  first_name: string
  last_name: string
}

interface AuthContextValue {
  customer: HttpTypes.StoreCustomer | null
  isLoading: boolean
  login: (email: string, password: string) => Promise<Result>
  register: (input: RegisterInput) => Promise<Result>
  logout: () => Promise<void>
  refresh: () => Promise<void>
  updateCustomer: (input: {
    first_name?: string
    last_name?: string
    phone?: string
  }) => Promise<Result>
  createAddress: (
    input: HttpTypes.StoreCreateCustomerAddress
  ) => Promise<Result>
  updateAddress: (
    addressId: string,
    input: HttpTypes.StoreUpdateCustomerAddress
  ) => Promise<Result>
  deleteAddress: (addressId: string) => Promise<Result>
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined)

function errorMessage(err: unknown): string {
  return err instanceof Error ? err.message : "Une erreur est survenue."
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [customer, setCustomer] = useState<HttpTypes.StoreCustomer | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  const refresh = useCallback(async () => {
    try {
      const { customer: fetched } = await sdk.store.customer.retrieve()
      setCustomer(fetched)
    } catch {
      setCustomer(null)
    }
  }, [])

  useEffect(() => {
    let active = true
    async function init() {
      setIsLoading(true)
      try {
        const { customer: fetched } = await sdk.store.customer.retrieve()
        if (active) setCustomer(fetched)
      } catch {
        if (active) setCustomer(null)
      } finally {
        if (active) setIsLoading(false)
      }
    }
    init()
    return () => {
      active = false
    }
  }, [])

  const login = useCallback(
    async (email: string, password: string): Promise<Result> => {
      try {
        await sdk.auth.login("customer", "emailpass", { email, password })
        const { customer: fetched } = await sdk.store.customer.retrieve()
        setCustomer(fetched)
        return { ok: true }
      } catch (err) {
        return { ok: false, error: errorMessage(err) }
      }
    },
    []
  )

  const register = useCallback(
    async (input: RegisterInput): Promise<Result> => {
      try {
        await sdk.auth.register("customer", "emailpass", {
          email: input.email,
          password: input.password,
        })
        await sdk.store.customer.create({
          first_name: input.first_name,
          last_name: input.last_name,
          email: input.email,
        })
        // Re-login pour établir une session complète après création du compte.
        await sdk.auth.login("customer", "emailpass", {
          email: input.email,
          password: input.password,
        })
        const { customer: fetched } = await sdk.store.customer.retrieve()
        setCustomer(fetched)

        // Email de bienvenue (non bloquant)
        fetch("/api/emails/welcome", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({
            email: input.email,
            first_name: input.first_name,
          }),
        }).catch(() => {})

        return { ok: true }
      } catch (err) {
        return { ok: false, error: errorMessage(err) }
      }
    },
    []
  )

  const logout = useCallback(async () => {
    try {
      await sdk.auth.logout()
    } catch {
      // ignore — on vide l'état local dans tous les cas
    } finally {
      setCustomer(null)
    }
  }, [])

  const updateCustomer = useCallback(
    async (input: {
      first_name?: string
      last_name?: string
      phone?: string
    }): Promise<Result> => {
      try {
        await sdk.store.customer.update(input)
        await refresh()
        return { ok: true }
      } catch (err) {
        return { ok: false, error: errorMessage(err) }
      }
    },
    [refresh]
  )

  const createAddress = useCallback(
    async (input: HttpTypes.StoreCreateCustomerAddress): Promise<Result> => {
      try {
        const { customer: updated } = await sdk.store.customer.createAddress(
          input
        )
        setCustomer(updated)
        return { ok: true }
      } catch (err) {
        return { ok: false, error: errorMessage(err) }
      }
    },
    []
  )

  const updateAddress = useCallback(
    async (
      addressId: string,
      input: HttpTypes.StoreUpdateCustomerAddress
    ): Promise<Result> => {
      try {
        const { customer: updated } = await sdk.store.customer.updateAddress(
          addressId,
          input
        )
        setCustomer(updated)
        return { ok: true }
      } catch (err) {
        return { ok: false, error: errorMessage(err) }
      }
    },
    []
  )

  const deleteAddress = useCallback(
    async (addressId: string): Promise<Result> => {
      try {
        await sdk.store.customer.deleteAddress(addressId)
        await refresh()
        return { ok: true }
      } catch (err) {
        return { ok: false, error: errorMessage(err) }
      }
    },
    [refresh]
  )

  const value = useMemo<AuthContextValue>(
    () => ({
      customer,
      isLoading,
      login,
      register,
      logout,
      refresh,
      updateCustomer,
      createAddress,
      updateAddress,
      deleteAddress,
    }),
    [
      customer,
      isLoading,
      login,
      register,
      logout,
      refresh,
      updateCustomer,
      createAddress,
      updateAddress,
      deleteAddress,
    ]
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) {
    throw new Error("useAuth doit être utilisé à l'intérieur de AuthProvider")
  }
  return ctx
}
