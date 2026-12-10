"use client"

import { useMemo, useState } from "react"
import Link from "next/link"
import {
  Check,
  ChevronRight,
  ChevronDown,
  Minus,
  Plus,
  ShoppingBag,
  ShieldCheck,
  Truck,
  Leaf,
  Heart,
  ZoomIn,
} from "lucide-react"
import type { HttpTypes } from "@medusajs/types"
import { useCart } from "@/context/cart-context"
import { useWishlist } from "@/context/wishlist-context"
import { formatPrice } from "@/lib/format"
import { SafeProductImage } from "@/components/SafeProductImage"
import { ProductCard } from "@/components/ProductCard"
import {
  WeightQuantitySelector,
  detectWeightStep,
} from "@/components/WeightQuantitySelector"

interface ProductDetailClientProps {
  product: HttpTypes.StoreProduct
  relatedProducts?: HttpTypes.StoreProduct[]
}

function Accordion({
  title,
  children,
  defaultOpen = false,
}: {
  title: string
  children: React.ReactNode
  defaultOpen?: boolean
}) {
  const [open, setOpen] = useState(defaultOpen)

  return (
    <div className="border-b border-brand-gold/25">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center justify-between py-4 text-left"
      >
        <span className="font-cinzel text-xs font-semibold tracking-[0.16em] text-brand-mahogany uppercase">
          {title}
        </span>
        <ChevronDown
          className={`h-4 w-4 text-brand-gold transition-transform duration-300 ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>
      <div
        className={`grid transition-all duration-300 ${
          open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
        }`}
      >
        <div className="overflow-hidden pb-5 text-sm leading-relaxed text-brand-taupe">
          {children}
        </div>
      </div>
    </div>
  )
}

export function ProductDetailClient({
  product,
  relatedProducts = [],
}: ProductDetailClientProps) {
  const { addItem, isUpdating } = useCart()
  const { isFavorite, toggleFavorite } = useWishlist()
  const favorite = isFavorite(product.id)

  const images = useMemo(() => {
    const urls = product.images?.map((img) => img.url).filter(Boolean) || []
    if (product.thumbnail && !urls.includes(product.thumbnail)) {
      return [product.thumbnail, ...urls]
    }
    return urls
  }, [product.images, product.thumbnail])

  const [selectedImage, setSelectedImage] = useState(0)
  const [isZoomed, setIsZoomed] = useState(false)
  const [zoomOrigin, setZoomOrigin] = useState({ x: 50, y: 50 })
  const [selectedVariantId, setSelectedVariantId] = useState(
    product.variants?.[0]?.id || ""
  )
  const [quantity, setQuantity] = useState(1)
  const [added, setAdded] = useState(false)

  const selectedVariant = useMemo(
    () =>
      product.variants?.find((v) => v.id === selectedVariantId) ||
      product.variants?.[0],
    [product.variants, selectedVariantId]
  )

  const priceAmount = selectedVariant?.calculated_price?.calculated_amount
  const currencyCode =
    selectedVariant?.calculated_price?.currency_code || "eur"

  const inStock = useMemo(() => {
    if (!selectedVariant) return false
    if (selectedVariant.manage_inventory === false) return true
    if (selectedVariant.allow_backorder) return true
    return (selectedVariant.inventory_quantity ?? 1) > 0
  }, [selectedVariant])

  const handleAddToCart = async (preparationPreference?: string) => {
    if (!selectedVariant?.id || !inStock || isUpdating) return
    await addItem(
      selectedVariant.id,
      quantity,
      preparationPreference
        ? { preparation_preference: preparationPreference }
        : undefined
    )
    setAdded(true)
    setTimeout(() => setAdded(false), 1800)
  }

  const weightConfig = useMemo(
    () =>
      detectWeightStep([
        selectedVariant?.title,
        product.subtitle,
        product.title,
        typeof product.metadata?.unit === "string"
          ? product.metadata.unit
          : undefined,
      ]),
    [selectedVariant?.title, product.subtitle, product.title, product.metadata]
  )

  const stickyTotalPrice =
    typeof priceAmount === "number" ? priceAmount * quantity : priceAmount

  return (
    <div className="mx-auto max-w-7xl px-4 pt-10 pb-24 sm:px-6 md:pb-10 lg:px-8">
      {/* Fil d'Ariane */}
      <nav
        aria-label="Fil d'Ariane"
        className="mb-8 flex flex-wrap items-center gap-2 text-xs text-brand-taupe"
      >
        <Link href="/" className="hover:text-brand-mahogany">
          Accueil
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <Link href="/products" className="hover:text-brand-mahogany">
          Catalogue
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="font-medium text-brand-ink">{product.title}</span>
      </nav>

      <div className="grid grid-cols-1 gap-12 lg:grid-cols-2">
        {/* Galerie d'images */}
        <div className="space-y-4">
          <div
            onMouseEnter={() => setIsZoomed(true)}
            onMouseLeave={() => {
              setIsZoomed(false)
              setZoomOrigin({ x: 50, y: 50 })
            }}
            onMouseMove={(e) => {
              const rect = e.currentTarget.getBoundingClientRect()
              const x = ((e.clientX - rect.left) / rect.width) * 100
              const y = ((e.clientY - rect.top) / rect.height) * 100
              setZoomOrigin({
                x: Math.max(0, Math.min(100, x)),
                y: Math.max(0, Math.min(100, y)),
              })
            }}
            className="group relative aspect-[4/5] w-full cursor-zoom-in overflow-hidden rounded-2xl border border-brand-gold/30 bg-brand-cream shadow-sm"
          >
            <div
              style={{
                transformOrigin: `${zoomOrigin.x}% ${zoomOrigin.y}%`,
              }}
              className={`relative h-full w-full transition-transform duration-200 ease-out ${
                isZoomed ? "scale-[1.9]" : "scale-100"
              }`}
            >
              <SafeProductImage
                src={images[selectedImage]}
                alt={product.title || "Produit"}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
            </div>

            {images[selectedImage] && !isZoomed && (
              <div className="pointer-events-none absolute right-3 bottom-3 inline-flex items-center gap-1.5 rounded-full border border-brand-gold/40 bg-brand-cream/90 px-3 py-1 text-[11px] font-medium text-brand-mahogany shadow-xs backdrop-blur-sm">
                <ZoomIn className="h-3.5 w-3.5 text-brand-gold" />
                Survoler pour zoomer
              </div>
            )}
          </div>

          {images.length > 1 && (
            <div className="grid grid-cols-5 gap-3">
              {images.map((url, index) => (
                <button
                  key={`${url}-${index}`}
                  type="button"
                  onClick={() => setSelectedImage(index)}
                  className={`relative aspect-square overflow-hidden rounded-xl border transition ${
                    selectedImage === index
                      ? "border-brand-mahogany ring-2 ring-brand-gold/40"
                      : "border-brand-gold/25 opacity-75 hover:opacity-100"
                  }`}
                >
                  <SafeProductImage
                    src={url}
                    alt={`${product.title} ${index + 1}`}
                    fill
                    sizes="120px"
                    className="object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Détails & Achat */}
        <div className="flex flex-col justify-center">
          {(product.categories?.[0]?.name || product.collection?.title) && (
            <span className="text-xs font-semibold tracking-[0.25em] text-brand-gold uppercase">
              {product.categories?.[0]?.name || product.collection?.title}
            </span>
          )}

          <h1 className="mt-2 font-serif text-3xl font-semibold text-brand-mahogany sm:text-4xl">
            {product.title}
          </h1>

          {product.subtitle && (
            <p className="mt-2 text-sm text-brand-taupe">{product.subtitle}</p>
          )}

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-y border-brand-gold/30 py-4">
            <span className="font-serif text-2xl font-semibold text-brand-ink">
              {formatPrice(priceAmount, currencyCode)}
            </span>
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[13px] font-medium ${
                inStock
                  ? "border-brand-gold/40 bg-brand-cream text-brand-mahogany"
                  : "border-red-200 bg-red-50 text-red-700"
              }`}
            >
              {inStock
                ? "En stock — Expédié sous 24h"
                : "Rupture de stock"}
            </span>
          </div>

          {product.description && (
            <p className="mt-6 text-sm leading-relaxed text-brand-ink/85 whitespace-pre-line">
              {product.description}
            </p>
          )}

          {/* Sélecteur de variantes */}
          {product.variants && product.variants.length > 1 && (
            <div className="mt-7">
              <p className="mb-2.5 text-xs font-semibold tracking-wider text-brand-ink uppercase">
                Format / Conditionnement
              </p>
              <div className="flex flex-wrap gap-2.5">
                {product.variants.map((variant) => {
                  const isSelected = variant.id === selectedVariant?.id
                  return (
                    <button
                      key={variant.id}
                      type="button"
                      onClick={() => setSelectedVariantId(variant.id)}
                      className={`rounded-full border px-4 py-2 text-xs font-medium transition ${
                        isSelected
                          ? "border-brand-mahogany bg-brand-mahogany text-white"
                          : "border-brand-gold/40 bg-brand-cream text-brand-ink hover:border-brand-mahogany"
                      }`}
                    >
                      {variant.title}
                    </button>
                  )
                })}
              </div>
            </div>
          )}

          {/* Quantité + Ajouter au panier (roue poids si gramme/kilo, sinon standard) */}
          {weightConfig.isWeightBased ? (
            <WeightQuantitySelector
              stepGrams={weightConfig.stepGrams}
              unitPrice={priceAmount}
              currencyCode={currencyCode}
              quantity={quantity}
              onChangeQuantity={setQuantity}
              onAddToCart={handleAddToCart}
              inStock={inStock}
              isUpdating={isUpdating}
              added={added}
              isFavorite={favorite}
              onToggleFavorite={() => toggleFavorite(product.id)}
            />
          ) : (
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <div className="flex items-center rounded-full border border-brand-gold/50 bg-brand-cream px-2 py-1">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Diminuer la quantité"
                  className="p-2 text-brand-ink hover:text-brand-mahogany"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="min-w-8 text-center text-sm font-semibold text-brand-ink">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => q + 1)}
                  aria-label="Augmenter la quantité"
                  className="p-2 text-brand-ink hover:text-brand-mahogany"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>

              <button
                type="button"
                disabled={!inStock || isUpdating}
                onClick={() => handleAddToCart()}
                className="flex flex-1 items-center justify-center gap-2 rounded-full bg-brand-mahogany px-8 py-3.5 text-xs font-semibold tracking-[0.2em] text-white uppercase transition hover:bg-brand-mahogany-dark disabled:cursor-not-allowed disabled:opacity-50"
              >
                {added ? (
                  <>
                    <Check className="h-4 w-4 text-brand-gold-light" />
                    Ajouté au panier
                  </>
                ) : (
                  <>
                    <ShoppingBag className="h-4 w-4" />
                    Ajouter au panier
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => toggleFavorite(product.id)}
                aria-label={favorite ? "Retirer des favoris" : "Ajouter aux favoris"}
                className={`flex items-center justify-center rounded-full border p-3.5 transition ${
                  favorite
                    ? "border-brand-mahogany bg-brand-mahogany text-white"
                    : "border-brand-gold/50 bg-brand-cream text-brand-mahogany hover:border-brand-mahogany"
                }`}
              >
                <Heart className={`h-4 w-4 ${favorite ? "fill-current" : ""}`} />
              </button>
            </div>
          )}

          {/* Accordéons */}
          <div className="mt-10">
            <Accordion title="Notes de Dégustation & Origine" defaultOpen>
              {product.description ? (
                <p>{product.description}</p>
              ) : (
                <p>
                  Une sélection issue de terroirs d&apos;exception, récoltée à
                  maturité et assemblée par notre maison pour révéler des
                  arômes rares et authentiques.
                </p>
              )}
            </Accordion>
            <Accordion title="Conseils de Conservation & Préparation">
              <p>
                Conserver à l&apos;abri de la lumière, de l&apos;humidité et de
                la chaleur, dans un contenant hermétique. Pour préserver toute
                la palette aromatique, doser avec parcimonie et laisser
                s&apos;exprimer les saveurs.
              </p>
            </Accordion>
            <Accordion title="Livraison & Garanties">
              <p>
                Expédition soignée sous 24/48h dans un conditionnement
                hermétique préservant fraîcheur et arômes. Paiement sécurisé
                (Stripe) ou règlement à la livraison.
              </p>
            </Accordion>
          </div>

          {/* Réassurance */}
          <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="flex items-center gap-2.5 rounded-xl border border-brand-gold/30 bg-brand-cream p-4 text-xs text-brand-taupe">
              <Leaf className="h-4 w-4 shrink-0 text-brand-gold" />
              <span>100% artisanal &amp; origines tracées</span>
            </div>
            <div className="flex items-center gap-2.5 rounded-xl border border-brand-gold/30 bg-brand-cream p-4 text-xs text-brand-taupe">
              <Truck className="h-4 w-4 shrink-0 text-brand-gold" />
              <span>Conditionnement hermétique à l&apos;expédition</span>
            </div>
          </div>
        </div>
      </div>

      {/* Vous aimerez aussi */}
      {relatedProducts.length > 0 && (
        <section className="mt-20 border-t border-brand-gold/25 pt-14">
          <div className="mb-10 text-center">
            <span className="text-[13px] font-semibold tracking-[0.25em] text-brand-gold uppercase">
              Même univers
            </span>
            <h2 className="mt-2 font-serif text-3xl font-semibold text-brand-mahogany">
              Vous aimerez aussi
            </h2>
          </div>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {relatedProducts.map((related) => (
              <ProductCard key={related.id} product={related} />
            ))}
          </div>
        </section>
      )}

      {/* Barre d'achat sticky mobile */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-brand-gold/40 bg-brand-cream/95 px-4 py-3 shadow-2xl backdrop-blur-md md:hidden">
        <div className="mx-auto flex max-w-lg items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="truncate font-serif text-sm font-semibold text-brand-ink">
              {product.title}
            </p>
            <p className="text-xs font-semibold text-brand-mahogany">
              {formatPrice(stickyTotalPrice, currencyCode)}
              {weightConfig.isWeightBased
                ? ` · ${
                    quantity * weightConfig.stepGrams >= 1000
                      ? `${(quantity * weightConfig.stepGrams) / 1000} kg`
                      : `${quantity * weightConfig.stepGrams} g`
                  }`
                : quantity > 1
                  ? ` · ×${quantity}`
                  : ""}
            </p>
          </div>

          <button
            type="button"
            disabled={!inStock || isUpdating}
            onClick={() => handleAddToCart()}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-brand-mahogany px-5 py-2.5 text-xs font-semibold tracking-wider text-white uppercase transition hover:bg-brand-mahogany-dark disabled:cursor-not-allowed disabled:opacity-50"
          >
            {added ? (
              <>
                <Check className="h-3.5 w-3.5 text-brand-gold-light" />
                Ajouté
              </>
            ) : (
              <>
                <ShoppingBag className="h-3.5 w-3.5" />
                {inStock ? "Ajouter" : "Épuisé"}
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  )
}
