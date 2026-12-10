"use client"

import { useEffect, useMemo, useState } from "react"
import Link from "next/link"
import { X, Minus, Plus, Check, ShoppingBag, ShieldCheck } from "lucide-react"
import type { HttpTypes } from "@medusajs/types"
import { useCart } from "@/context/cart-context"
import { formatPrice } from "@/lib/format"
import { SafeProductImage } from "@/components/SafeProductImage"

interface QuickViewModalProps {
  product: HttpTypes.StoreProduct | null
  onClose: () => void
}

export function QuickViewModal({ product, onClose }: QuickViewModalProps) {
  const { addItem, isUpdating } = useCart()
  const [selectedVariantId, setSelectedVariantId] = useState("")
  const [quantity, setQuantity] = useState(1)
  const [added, setAdded] = useState(false)

  useEffect(() => {
    if (product) {
      setSelectedVariantId(product.variants?.[0]?.id || "")
      setQuantity(1)
      setAdded(false)
      document.body.style.overflow = "hidden"
    } else {
      document.body.style.overflow = ""
    }
    return () => {
      document.body.style.overflow = ""
    }
  }, [product])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose()
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [onClose])

  const selectedVariant = useMemo(
    () =>
      product?.variants?.find((v) => v.id === selectedVariantId) ||
      product?.variants?.[0],
    [product, selectedVariantId]
  )

  const priceAmount = selectedVariant?.calculated_price?.calculated_amount
  const currencyCode =
    selectedVariant?.calculated_price?.currency_code || "eur"
  const inStock =
    selectedVariant?.manage_inventory === false ||
    selectedVariant?.allow_backorder ||
    (selectedVariant?.inventory_quantity ?? 1) > 0

  if (!product) return null

  const images = [
    product.thumbnail,
    ...(product.images?.map((i) => i.url).filter(Boolean) || []),
  ].filter((u): u is string => Boolean(u))

  const handleAdd = async () => {
    if (!selectedVariant?.id || !inStock || isUpdating) return
    await addItem(selectedVariant.id, quantity)
    setAdded(true)
    setTimeout(() => setAdded(false), 1600)
  }

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
      <div
        onClick={onClose}
        className="fixed inset-0 bg-brand-ink/55 backdrop-blur-sm animate-fade-in"
      />

      <div className="relative z-10 flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-brand-gold/40 bg-brand-cream shadow-2xl animate-fade-up sm:flex-row">
        <button
          type="button"
          onClick={onClose}
          aria-label="Fermer l'aperçu"
          className="absolute top-3 right-3 z-20 rounded-full border border-brand-gold/30 bg-white/90 p-2 text-brand-taupe transition hover:text-brand-mahogany"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Visuel */}
        <div className="relative aspect-square w-full shrink-0 border-b border-brand-gold/25 bg-white sm:aspect-auto sm:w-2/5 sm:border-r sm:border-b-0">
          <SafeProductImage
            src={images[0]}
            alt={product.title || "Produit"}
            fill
            sizes="(max-width: 640px) 100vw, 40vw"
            className="object-cover"
          />
        </div>

        {/* Contenu */}
        <div className="flex flex-1 flex-col overflow-y-auto p-6">
          <span className="text-[12px] font-semibold tracking-[0.25em] text-brand-gold uppercase">
            {product.categories?.[0]?.name ||
              product.collection?.title ||
              "Sélection"}
          </span>
          <h3 className="mt-1.5 font-serif text-2xl font-semibold text-brand-mahogany">
            {product.title}
          </h3>
          {product.subtitle && (
            <p className="mt-1 text-xs text-brand-taupe">{product.subtitle}</p>
          )}

          <div className="mt-4 flex items-baseline gap-3 border-y border-brand-gold/30 py-3">
            <span className="font-serif text-xl font-semibold text-brand-ink">
              {formatPrice(priceAmount, currencyCode)}
            </span>
            <span
              className={`rounded-full border px-2.5 py-0.5 text-[12px] font-medium ${
                inStock
                  ? "border-brand-gold/40 bg-brand-cream text-brand-mahogany"
                  : "border-red-200 bg-red-50 text-red-700"
              }`}
            >
              {inStock ? "En stock" : "Rupture"}
            </span>
          </div>

          {product.variants && product.variants.length > 1 && (
            <div className="mt-5">
              <p className="mb-2 text-[13px] font-semibold tracking-wider text-brand-ink uppercase">
                Format / Conditionnement
              </p>
              <div className="flex flex-wrap gap-2">
                {product.variants.map((variant) => (
                  <button
                    key={variant.id}
                    type="button"
                    onClick={() => setSelectedVariantId(variant.id)}
                    className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition ${
                      variant.id === selectedVariant?.id
                        ? "border-brand-mahogany bg-brand-mahogany text-white"
                        : "border-brand-gold/40 bg-white text-brand-ink hover:border-brand-mahogany"
                    }`}
                  >
                    {variant.title}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="mt-6 flex items-center gap-3">
            <div className="flex items-center rounded-full border border-brand-gold/50 bg-white px-2 py-1">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                aria-label="Diminuer la quantité"
                className="p-1.5 text-brand-ink hover:text-brand-mahogany"
              >
                <Minus className="h-3.5 w-3.5" />
              </button>
              <span className="min-w-7 text-center text-sm font-semibold text-brand-ink">
                {quantity}
              </span>
              <button
                type="button"
                onClick={() => setQuantity((q) => q + 1)}
                aria-label="Augmenter la quantité"
                className="p-1.5 text-brand-ink hover:text-brand-mahogany"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
            </div>

            <button
              type="button"
              disabled={!inStock || isUpdating}
              onClick={handleAdd}
              className="flex flex-1 items-center justify-center gap-2 rounded-full bg-brand-mahogany px-6 py-3 text-xs font-semibold tracking-[0.18em] text-white uppercase transition hover:bg-brand-mahogany-dark disabled:cursor-not-allowed disabled:opacity-50"
            >
              {added ? (
                <>
                  <Check className="h-4 w-4 text-brand-gold-light" />
                  Ajouté
                </>
              ) : (
                <>
                  <ShoppingBag className="h-4 w-4" />
                  Ajouter au panier
                </>
              )}
            </button>
          </div>

          <div className="mt-4 flex items-center gap-2 text-[13px] text-brand-taupe">
            <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-brand-gold" />
            <span>Conditionnement hermétique — fraîcheur préservée.</span>
          </div>

          <Link
            href={`/products/${product.handle}`}
            onClick={onClose}
            className="mt-5 inline-block self-start text-xs font-semibold tracking-[0.14em] text-brand-mahogany uppercase underline decoration-brand-gold/50 underline-offset-4 transition hover:decoration-brand-gold"
          >
            Voir la fiche complète
          </Link>
        </div>
      </div>
    </div>
  )
}
