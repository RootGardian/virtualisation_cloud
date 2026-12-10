"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { Heart, ArrowRight } from "lucide-react"
import type { HttpTypes } from "@medusajs/types"
import { sdk } from "@/lib/medusa"
import { useWishlist } from "@/context/wishlist-context"
import { useCart } from "@/context/cart-context"
import { OrnamentDivider } from "@/components/OrnamentDivider"
import { ProductCard } from "@/components/ProductCard"

export default function FavorisPage() {
  const { wishlistIds } = useWishlist()
  const { region } = useCart()
  const [products, setProducts] = useState<HttpTypes.StoreProduct[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true

    async function loadFavorites() {
      if (wishlistIds.length === 0) {
        setProducts([])
        setLoading(false)
        return
      }
      setLoading(true)
      try {
        const { products: fetched } = await sdk.store.product.list({
          id: wishlistIds,
          region_id: region?.id,
          fields: "*variants.calculated_price,+variants.inventory_quantity",
        })
        if (active) {
          setProducts(fetched || [])
        }
      } catch {
        if (active) setProducts([])
      } finally {
        if (active) setLoading(false)
      }
    }

    loadFavorites()
    return () => {
      active = false
    }
  }, [wishlistIds, region?.id])

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-10 text-center">
        <span className="eyebrow">Votre Sélection</span>
        <h1 className="mt-3 font-serif text-4xl font-semibold text-brand-mahogany">
          Mes Favoris
        </h1>
        <OrnamentDivider className="mt-5" />
      </div>

      {loading ? (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {[...Array(4)].map((_, i) => (
            <div
              key={i}
              className="aspect-[4/5] animate-pulse rounded-2xl border border-brand-gold/20 bg-brand-cream"
            />
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className="mx-auto max-w-md rounded-2xl border border-brand-gold/40 bg-brand-cream p-10 text-center">
          <Heart className="mx-auto h-8 w-8 text-brand-gold/70" />
          <p className="mt-4 font-serif text-2xl font-semibold text-brand-mahogany">
            Aucun favori enregistré
          </p>
          <p className="mt-2 text-sm text-brand-taupe">
            Cliquez sur le cœur sur vos produits préférés pour les retrouver
            facilement ici.
          </p>
          <Link
            href="/products"
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-brand-mahogany px-7 py-3 text-xs font-semibold tracking-widest text-white uppercase transition hover:bg-brand-mahogany-dark"
          >
            Explorer le catalogue
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  )
}

