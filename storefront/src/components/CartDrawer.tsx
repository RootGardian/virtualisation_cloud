"use client"

import Link from "next/link"
import { X, Minus, Plus, Trash2, ShoppingBag, ArrowRight, CheckCircle2 } from "lucide-react"
import { useCart } from "@/context/cart-context"
import { formatPrice } from "@/lib/format"
import { SafeProductImage } from "@/components/SafeProductImage"

const FREE_SHIPPING_THRESHOLD = 60

export function CartDrawer() {
  const {
    cart,
    isDrawerOpen,
    closeDrawer,
    updateItem,
    removeItem,
    isUpdating,
  } = useCart()

  if (!isDrawerOpen) return null

  const items = cart?.items || []
  const currencyCode = cart?.currency_code || "eur"
  const subtotal = cart?.subtotal ?? 0
  const remaining = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal)
  const progress = Math.min(100, (subtotal / FREE_SHIPPING_THRESHOLD) * 100)
  const freeShippingReached = remaining <= 0

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Backdrop */}
      <div
        onClick={closeDrawer}
        className="fixed inset-0 bg-brand-ink/45 backdrop-blur-xs animate-fade-in"
      />

      {/* Panel */}
      <aside className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-brand-gold/40 bg-brand-cream shadow-2xl animate-fade-up">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-brand-gold/30 px-6 py-5">
          <div>
            <h2 className="font-serif text-2xl font-semibold text-brand-mahogany">
              Votre Panier
            </h2>
            <p className="text-xs text-brand-taupe">Sélection Shakûr Épicerie</p>
          </div>
          <button
            type="button"
            onClick={closeDrawer}
            aria-label="Fermer le panier"
            className="rounded-full border border-brand-gold/30 p-2 text-brand-taupe transition hover:border-brand-mahogany hover:text-brand-mahogany"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Barre de progression — livraison offerte */}
        {items.length > 0 && (
          <div className="border-b border-brand-gold/25 px-6 py-4">
            <p className="text-[13px] font-medium tracking-wide text-brand-ink">
              {freeShippingReached ? (
                <span className="inline-flex items-center gap-1.5 text-brand-gold">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Livraison offerte débloquée
                </span>
              ) : (
                <>
                  Plus que{" "}
                  <span className="font-semibold text-brand-mahogany">
                    {formatPrice(remaining, currencyCode)}
                  </span>{" "}
                  pour bénéficier de la livraison offerte
                </>
              )}
            </p>
            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-brand-parchemin">
              <div
                className={`h-full rounded-full transition-all duration-500 ${
                  freeShippingReached ? "bg-brand-gold" : "bg-brand-mahogany"
                }`}
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        )}

        {/* Items */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full border border-brand-gold/40 bg-white text-brand-gold">
                <ShoppingBag className="h-7 w-7" />
              </div>
              <p className="font-serif text-xl font-medium text-brand-ink">
                Votre panier est vide
              </p>
              <p className="mt-1 max-w-xs text-xs text-brand-taupe">
                Découvrez nos épices rares, thés d&apos;exception et trésors
                artisanaux.
              </p>
              <Link
                href="/products"
                onClick={closeDrawer}
                className="mt-6 rounded-full bg-brand-mahogany px-7 py-3 text-xs font-semibold tracking-widest text-white uppercase transition hover:bg-brand-mahogany-dark"
              >
                Explorer le catalogue
              </Link>
            </div>
          ) : (
            <ul className="space-y-4">
              {items.map((item) => (
                <li
                  key={item.id}
                  className="flex gap-4 rounded-xl border border-brand-gold/25 bg-white p-3.5"
                >
                  <div className="relative h-20 w-16 shrink-0 overflow-hidden rounded-lg border border-brand-gold/15 bg-brand-cream">
                    <SafeProductImage
                      src={item.thumbnail}
                      alt={item.title || "Produit"}
                      fill
                      sizes="64px"
                      className="object-cover"
                    />
                  </div>

                  <div className="flex flex-1 flex-col justify-between">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="font-serif text-sm font-semibold leading-snug text-brand-ink">
                          {item.product_title || item.title}
                        </h3>
                        {item.variant_title &&
                          item.variant_title !== "Default Variant" && (
                            <p className="mt-0.5 text-[13px] text-brand-taupe">
                              {item.variant_title}
                            </p>
                          )}
                      </div>
                      <button
                        type="button"
                        disabled={isUpdating}
                        onClick={() => removeItem(item.id)}
                        aria-label="Supprimer l'article"
                        className="text-brand-taupe/70 transition hover:text-brand-mahogany disabled:opacity-40"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="mt-2 flex items-center justify-between">
                      <div className="flex items-center rounded-full border border-brand-gold/40 bg-brand-cream">
                        <button
                          type="button"
                          disabled={isUpdating}
                          onClick={() =>
                            updateItem(item.id, (item.quantity || 1) - 1)
                          }
                          aria-label="Diminuer la quantité"
                          className="px-2.5 py-1 text-brand-ink hover:text-brand-mahogany disabled:opacity-40"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="min-w-6 text-center text-xs font-medium text-brand-ink">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          disabled={isUpdating}
                          onClick={() =>
                            updateItem(item.id, (item.quantity || 1) + 1)
                          }
                          aria-label="Augmenter la quantité"
                          className="px-2.5 py-1 text-brand-ink hover:text-brand-mahogany disabled:opacity-40"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>

                      <span className="text-sm font-semibold text-brand-mahogany">
                        {formatPrice(item.total ?? item.unit_price, currencyCode)}
                      </span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Footer */}
        {items.length > 0 && (
          <div className="border-t border-brand-gold/30 bg-white px-6 py-5">
            <div className="mb-4 flex items-center justify-between text-sm">
              <span className="text-brand-taupe">Sous-total</span>
              <span className="font-serif text-lg font-semibold text-brand-ink">
                {formatPrice(subtotal, currencyCode)}
              </span>
            </div>
            <p className="mb-4 text-[13px] text-brand-taupe">
              Frais de livraison et taxes calculés à l&apos;étape suivante.
            </p>
            <Link
              href="/checkout"
              onClick={closeDrawer}
              className="flex w-full items-center justify-center gap-2 rounded-full bg-brand-mahogany px-6 py-3.5 text-xs font-semibold tracking-widest text-white uppercase transition hover:bg-brand-mahogany-dark"
            >
              Passer la commande
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        )}
      </aside>
    </div>
  )
}
