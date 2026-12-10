"use client"

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react"
import { sdk } from "@/lib/medusa"
import { useAuth } from "@/context/auth-context"
import { useToast } from "@/context/toast-context"

const WISHLIST_STORAGE_KEY = "shakur_wishlist_ids"

interface WishlistContextValue {
  wishlistIds: string[]
  isFavorite: (productId: string) => boolean
  toggleFavorite: (productId: string) => Promise<void>
  clearWishlist: () => void
}

const WishlistContext = createContext<WishlistContextValue | undefined>(
  undefined
)

export function WishlistProvider({ children }: { children: React.ReactNode }) {
  const { customer } = useAuth()
  const { toast } = useToast()
  const [wishlistIds, setWishlistIds] = useState<string[]>([])

  // Charger depuis localStorage au montage
  useEffect(() => {
    try {
      const raw = localStorage.getItem(WISHLIST_STORAGE_KEY)
      if (raw) {
        const parsed = JSON.parse(raw)
        if (Array.isArray(parsed)) {
          setWishlistIds(parsed.filter((id) => typeof id === "string"))
        }
      }
    } catch {
      // Ignore erreur localStorage
    }
  }, [])

  // Synchroniser avec les métadonnées client Medusa si connecté
  useEffect(() => {
    if (!customer) return
    const remoteList = Array.isArray(customer.metadata?.wishlist)
      ? (customer.metadata.wishlist as string[]).filter(
          (id) => typeof id === "string"
        )
      : []

    if (remoteList.length > 0) {
      setWishlistIds((prev) => {
        const merged = Array.from(new Set([...prev, ...remoteList]))
        try {
          localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(merged))
        } catch {
          // Ignore
        }
        return merged
      })
    }
  }, [customer])

  const isFavorite = useCallback(
    (productId: string) => wishlistIds.includes(productId),
    [wishlistIds]
  )

  const toggleFavorite = useCallback(
    async (productId: string) => {
      const exists = wishlistIds.includes(productId)
      const next = exists
        ? wishlistIds.filter((id) => id !== productId)
        : [...wishlistIds, productId]

      setWishlistIds(next)
      try {
        localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(next))
      } catch {
        // Ignore
      }

      toast(exists ? "Retiré de vos favoris" : "Ajouté à vos favoris")

      if (customer) {
        try {
          await sdk.store.customer.update({
            metadata: {
              ...(customer.metadata || {}),
              wishlist: next,
            },
          })
        } catch {
          // Garde la sauvegarde locale même si la synchro distante échoue
        }
      }
    },
    [wishlistIds, customer, toast]
  )

  const clearWishlist = useCallback(() => {
    setWishlistIds([])
    try {
      localStorage.removeItem(WISHLIST_STORAGE_KEY)
    } catch {
      // Ignore
    }
  }, [])

  const value = useMemo(
    () => ({ wishlistIds, isFavorite, toggleFavorite, clearWishlist }),
    [wishlistIds, isFavorite, toggleFavorite, clearWishlist]
  )

  return (
    <WishlistContext.Provider value={value}>
      {children}
    </WishlistContext.Provider>
  )
}

export function useWishlist() {
  const ctx = useContext(WishlistContext)
  if (!ctx) {
    throw new Error(
      "useWishlist doit être utilisé à l'intérieur de WishlistProvider"
    )
  }
  return ctx
}

