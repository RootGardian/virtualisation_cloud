"use client"

import { useState } from "react"
import Link from "next/link"
import { ShoppingBag, Check, Eye, Heart } from "lucide-react"
import type { HttpTypes } from "@medusajs/types"
import { useCart } from "@/context/cart-context"
import { useWishlist } from "@/context/wishlist-context"
import { formatPrice, getProductPrice } from "@/lib/format"
import { SafeProductImage } from "@/components/SafeProductImage"
import { QuickViewModal } from "@/components/QuickViewModal"
import { Tilt } from "@/components/Tilt"

interface ProductCardProps {
  product: HttpTypes.StoreProduct
}

export function ProductCard({ product }: ProductCardProps) {
  const { addItem, isUpdating } = useCart()
  const { isFavorite, toggleFavorite } = useWishlist()
  const [added, setAdded] = useState(false)
  const [quickViewOpen, setQuickViewOpen] = useState(false)
  const favorite = isFavorite(product.id)

  const { amount, currencyCode } = getProductPrice(product)
  const firstVariantId = product.variants?.[0]?.id
  const variantCount = product.variants?.length || 0
  const categoryName =
    product.categories?.[0]?.name || product.collection?.title || "Sélection"

  const handleQuickAdd = async (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (!firstVariantId || isUpdating) return
    await addItem(firstVariantId, 1)
    setAdded(true)
    setTimeout(() => setAdded(false), 1600)
  }

  return (
    <>
      <Tilt className="h-full">
        <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-brand-gold/30 bg-brand-cream transition duration-300 hover:border-brand-gold hover:shadow-xl hover:shadow-brand-ink/5">
        <Link
          href={`/products/${product.handle}`}
          className="relative aspect-[4/5] w-full overflow-hidden bg-white"
        >
          <SafeProductImage
            src={product.thumbnail}
            alt={product.title || "Produit Shakûr Épicerie"}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            className="object-cover transition-transform duration-700 group-hover:scale-105"
          />

          {/* Badge */}
          <span className="absolute top-3 left-3 rounded-full border border-brand-gold/30 bg-brand-cream/90 px-3 py-1 text-[12px] font-semibold tracking-[0.18em] text-brand-mahogany uppercase backdrop-blur-sm">
            {categoryName}
          </span>

          {/* Favori */}
          <button
            type="button"
            aria-label={favorite ? "Retirer des favoris" : "Ajouter aux favoris"}
            onClick={(e) => {
              e.preventDefault()
              e.stopPropagation()
              toggleFavorite(product.id)
            }}
            className={`absolute top-3 right-3 rounded-full border p-2 backdrop-blur-sm transition ${
              favorite
                ? "border-brand-mahogany bg-brand-mahogany text-white"
                : "border-brand-gold/30 bg-brand-cream/90 text-brand-mahogany hover:border-brand-mahogany"
            }`}
          >
            <Heart className={`h-3.5 w-3.5 ${favorite ? "fill-current" : ""}`} />
          </button>

          {/* Overlay d'actions au survol */}
          <div className="absolute inset-x-0 bottom-0 flex translate-y-3 items-center justify-center gap-2 bg-gradient-to-t from-brand-ink/40 to-transparent p-4 opacity-0 transition duration-300 group-hover:translate-y-0 group-hover:opacity-100">
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault()
                e.stopPropagation()
                setQuickViewOpen(true)
              }}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/50 bg-white/95 px-4 py-2 text-[13px] font-semibold tracking-wider text-brand-mahogany uppercase backdrop-blur transition hover:bg-white"
            >
              <Eye className="h-3.5 w-3.5" />
              Aperçu rapide
            </button>
          </div>
        </Link>

        <div className="flex flex-1 flex-col justify-between p-4">
          <div>
            <span className="inline-block text-[12px] font-semibold tracking-[0.2em] text-brand-mahogany uppercase">
              {categoryName}
            </span>
            <Link href={`/products/${product.handle}`}>
              <h3 className="mt-1 font-serif text-lg font-semibold leading-snug text-brand-ink transition-colors group-hover:text-brand-mahogany line-clamp-1">
                {product.title}
              </h3>
            </Link>
            {product.subtitle && (
              <p className="mt-1 text-xs text-brand-taupe line-clamp-2">
                {product.subtitle}
              </p>
            )}
          </div>

          <div className="mt-4 flex items-center justify-between gap-2 border-t border-brand-gold/20 pt-3">
            <div>
              <span className="block text-sm font-semibold text-brand-mahogany">
                {formatPrice(amount, currencyCode)}
              </span>
              {variantCount > 1 && (
                <span className="text-[12px] font-medium text-brand-ink/70">
                  {variantCount} formats
                </span>
              )}
            </div>

            {firstVariantId && (
              <button
                type="button"
                disabled={isUpdating}
                onClick={handleQuickAdd}
                className="btn-shine inline-flex items-center gap-1.5 rounded-full bg-brand-mahogany px-3.5 py-2 text-[13px] font-medium tracking-wider text-white uppercase transition hover:bg-brand-mahogany-dark disabled:opacity-50"
              >
                {added ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-brand-gold-light" />
                    Ajouté
                  </>
                ) : (
                  <>
                    <ShoppingBag className="h-3.5 w-3.5" />
                    Ajouter
                  </>
                )}
              </button>
            )}
          </div>
        </div>
        </article>
      </Tilt>

      <QuickViewModal
        product={quickViewOpen ? product : null}
        onClose={() => setQuickViewOpen(false)}
      />
    </>
  )
}
