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
import { useToast } from "@/context/toast-context"

const CART_STORAGE_KEY = "shakur_medusa_cart_id"
const REGION_STORAGE_KEY = "shakur_medusa_region_id"

function setRegionCookie(regionId: string) {
  document.cookie = `region_id=${regionId}; path=/; max-age=31536000; samesite=lax`
}

interface CartContextValue {
  cart: HttpTypes.StoreCart | null
  regions: HttpTypes.StoreRegion[]
  region: HttpTypes.StoreRegion | null
  isLoading: boolean
  isUpdating: boolean
  isDrawerOpen: boolean
  itemCount: number
  openDrawer: () => void
  closeDrawer: () => void
  setRegionId: (regionId: string) => Promise<void>
  addItem: (
    variantId: string,
    quantity?: number,
    metadata?: Record<string, unknown>
  ) => Promise<void>
  updateItem: (lineItemId: string, quantity: number) => Promise<void>
  removeItem: (lineItemId: string) => Promise<void>
  refreshCart: () => Promise<HttpTypes.StoreCart | null>
  clearCart: () => void
}

const CartContext = createContext<CartContextValue | undefined>(undefined)

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [cart, setCart] = useState<HttpTypes.StoreCart | null>(null)
  const [regions, setRegions] = useState<HttpTypes.StoreRegion[]>([])
  const [regionId, setRegionIdState] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isUpdating, setIsUpdating] = useState(false)
  const [isDrawerOpen, setIsDrawerOpen] = useState(false)
  const { toast } = useToast()

  const region = useMemo(
    () => regions.find((r) => r.id === regionId) || regions[0] || null,
    [regions, regionId]
  )

  const ensureCart = useCallback(
    async (targetRegionId?: string): Promise<HttpTypes.StoreCart | null> => {
      const effectiveRegionId =
        targetRegionId || regionId || regions[0]?.id || undefined
      if (!effectiveRegionId) return null

      const { cart: newCart } = await sdk.store.cart.create({
        region_id: effectiveRegionId,
      })
      localStorage.setItem(CART_STORAGE_KEY, newCart.id)
      setCart(newCart)
      return newCart
    },
    [regionId, regions]
  )

  useEffect(() => {
    let active = true

    async function init() {
      setIsLoading(true)
      try {
        const { regions: fetchedRegions } = await sdk.store.region.list()
        if (!active) return

        setRegions(fetchedRegions)

        const savedRegionId = localStorage.getItem(REGION_STORAGE_KEY)
        const initialRegion =
          fetchedRegions.find((r) => r.id === savedRegionId) ||
          fetchedRegions[0] ||
          null

        if (initialRegion) {
          setRegionIdState(initialRegion.id)
          localStorage.setItem(REGION_STORAGE_KEY, initialRegion.id)
          setRegionCookie(initialRegion.id)
        }

        const savedCartId = localStorage.getItem(CART_STORAGE_KEY)
        if (savedCartId) {
          try {
            const { cart: existingCart } =
              await sdk.store.cart.retrieve(savedCartId)
            if (active && existingCart) {
              setCart(existingCart)
              return
            }
          } catch {
            localStorage.removeItem(CART_STORAGE_KEY)
          }
        }

        if (initialRegion) {
          const { cart: createdCart } = await sdk.store.cart.create({
            region_id: initialRegion.id,
          })
          if (active) {
            localStorage.setItem(CART_STORAGE_KEY, createdCart.id)
            setCart(createdCart)
          }
        }
      } catch {
        // Backend ou Publishable Key pas encore configuré
      } finally {
        if (active) setIsLoading(false)
      }
    }

    init()
    return () => {
      active = false
    }
  }, [])

  const refreshCart = useCallback(async () => {
    const id = cart?.id || localStorage.getItem(CART_STORAGE_KEY)
    if (!id) return null
    try {
      const { cart: freshCart } = await sdk.store.cart.retrieve(id)
      setCart(freshCart)
      return freshCart
    } catch {
      return null
    }
  }, [cart?.id])

  const setRegionId = useCallback(
    async (newRegionId: string) => {
      setRegionIdState(newRegionId)
      localStorage.setItem(REGION_STORAGE_KEY, newRegionId)
      setRegionCookie(newRegionId)
      setIsUpdating(true)
      try {
        if (cart?.id) {
          const { cart: updatedCart } = await sdk.store.cart.update(cart.id, {
            region_id: newRegionId,
          })
          setCart(updatedCart)
        } else {
          await ensureCart(newRegionId)
        }
      } catch {
        await ensureCart(newRegionId)
      } finally {
        setIsUpdating(false)
      }
    },
    [cart?.id, ensureCart]
  )

  const addItem = useCallback(
    async (
      variantId: string,
      quantity = 1,
      metadata?: Record<string, unknown>
    ) => {
      setIsUpdating(true)
      try {
        let activeCart = cart
        if (!activeCart) {
          activeCart = await ensureCart()
        }
        if (!activeCart) {
          toast("Impossible de créer le panier — vérifiez la connexion", "error")
          return
        }

        const { cart: updatedCart } = await sdk.store.cart.createLineItem(
          activeCart.id,
          {
            variant_id: variantId,
            quantity,
            ...(metadata ? { metadata } : {}),
          }
        )
        setCart(updatedCart)
        setIsDrawerOpen(true)
        toast("Produit ajouté au panier")
      } catch {
        toast("Erreur réseau — réessayez", "error")
      } finally {
        setIsUpdating(false)
      }
    },
    [cart, ensureCart, toast]
  )

  const updateItem = useCallback(
    async (lineItemId: string, quantity: number) => {
      if (!cart?.id) return
      setIsUpdating(true)
      try {
        if (quantity <= 0) {
          await sdk.store.cart.deleteLineItem(cart.id, lineItemId)
          await refreshCart()
        } else {
          const { cart: updatedCart } = await sdk.store.cart.updateLineItem(
            cart.id,
            lineItemId,
            { quantity }
          )
          setCart(updatedCart)
        }
      } catch {
        toast("Erreur lors de la mise à jour du panier", "error")
      } finally {
        setIsUpdating(false)
      }
    },
    [cart?.id, refreshCart, toast]
  )

  const removeItem = useCallback(
    async (lineItemId: string) => {
      if (!cart?.id) return
      setIsUpdating(true)
      try {
        await sdk.store.cart.deleteLineItem(cart.id, lineItemId)
        await refreshCart()
      } catch {
        toast("Erreur lors de la suppression de l'article", "error")
      } finally {
        setIsUpdating(false)
      }
    },
    [cart?.id, refreshCart, toast]
  )

  const clearCart = useCallback(() => {
    localStorage.removeItem(CART_STORAGE_KEY)
    setCart(null)
  }, [])

  const itemCount = useMemo(
    () =>
      cart?.items?.reduce((sum, item) => sum + (item.quantity || 0), 0) || 0,
    [cart?.items]
  )

  const value = useMemo<CartContextValue>(
    () => ({
      cart,
      regions,
      region,
      isLoading,
      isUpdating,
      isDrawerOpen,
      itemCount,
      openDrawer: () => setIsDrawerOpen(true),
      closeDrawer: () => setIsDrawerOpen(false),
      setRegionId,
      addItem,
      updateItem,
      removeItem,
      refreshCart,
      clearCart,
    }),
    [
      cart,
      regions,
      region,
      isLoading,
      isUpdating,
      isDrawerOpen,
      itemCount,
      setRegionId,
      addItem,
      updateItem,
      removeItem,
      refreshCart,
      clearCart,
    ]
  )

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export function useCart() {
  const ctx = useContext(CartContext)
  if (!ctx) {
    throw new Error("useCart doit être utilisé à l'intérieur de CartProvider")
  }
  return ctx
}

