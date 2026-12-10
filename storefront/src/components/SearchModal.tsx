"use client"

import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import { Search, X, Loader2 } from "lucide-react"
import type { HttpTypes } from "@medusajs/types"
import { sdk } from "@/lib/medusa"
import { useCart } from "@/context/cart-context"
import { formatPrice, getProductPrice } from "@/lib/format"
import { SafeProductImage } from "@/components/SafeProductImage"
import { FleurDeLis } from "@/components/Ornaments"

interface SearchModalProps {
  open: boolean
  onClose: () => void
}

export function SearchModal({ open, onClose }: SearchModalProps) {
  const { region } = useCart()
  const [query, setQuery] = useState("")
  const [results, setResults] = useState<HttpTypes.StoreProduct[]>([])
  const [loading, setLoading] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (open) {
      setQuery("")
      setResults([])
      setTimeout(() => inputRef.current?.focus(), 60)
      document.body.style.overflow = "hidden"
    } else {
      document.body.style.overflow = ""
    }
    return () => {
      document.body.style.overflow = ""
    }
  }, [open])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose()
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [onClose])

  useEffect(() => {
    if (!open) return
    const q = query.trim()
    if (q.length < 2) {
      setResults([])
      setLoading(false)
      return
    }

    let active = true
    const timer = setTimeout(async () => {
      setLoading(true)
      try {
        const { products } = await sdk.store.product.list({
          q,
          limit: 8,
          fields: "*thumbnail,*variants.calculated_price,*collection,*categories",
          ...(region?.id ? { region_id: region.id } : {}),
        })
        if (active) setResults(products || [])
      } catch {
        if (active) setResults([])
      } finally {
        if (active) setLoading(false)
      }
    }, 260)

    return () => {
      active = false
      clearTimeout(timer)
    }
  }, [query, open, region?.id])

  if (!open) return null

  return (
    <div className="fixed inset-0 z-[60] flex items-start justify-center px-4 pt-20 sm:pt-28">
      <div
        onClick={onClose}
        className="fixed inset-0 bg-brand-ink/50 backdrop-blur-sm animate-fade-in"
      />

      <div className="relative z-10 w-full max-w-2xl overflow-hidden rounded-2xl border border-brand-gold/40 bg-brand-cream shadow-2xl animate-fade-up">
        <div className="flex items-center gap-3 border-b border-brand-gold/25 px-5 py-4">
          <Search className="h-4 w-4 text-brand-gold" />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Rechercher une épice, un thé, une saveur..."
            aria-label="Rechercher un produit"
            className="flex-1 bg-transparent text-sm text-brand-ink placeholder:text-brand-taupe/70 focus:outline-none"
          />
          {loading ? (
            <Loader2 className="h-4 w-4 animate-spin text-brand-gold" />
          ) : (
            <button
              type="button"
              onClick={onClose}
              aria-label="Fermer la recherche"
              className="rounded-full p-1.5 text-brand-taupe transition hover:text-brand-mahogany"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <div className="max-h-[60vh] overflow-y-auto p-3">
          {query.trim().length < 2 ? (
            <div className="flex flex-col items-center justify-center py-14 text-center">
              <FleurDeLis className="h-8 w-8 text-brand-gold/40" />
              <p className="mt-3 font-serif text-lg text-brand-taupe">
                Laissez-vous guider par vos envies
              </p>
              <p className="mt-1 text-xs text-brand-taupe/80">
                Saisissez au moins deux caractères pour explorer le catalogue.
              </p>
            </div>
          ) : results.length === 0 && !loading ? (
            <div className="py-14 text-center">
              <p className="font-serif text-lg text-brand-mahogany">
                Aucune création ne correspond
              </p>
              <p className="mt-1 text-xs text-brand-taupe">
                Essayez un autre mot-clé ou parcourez le catalogue complet.
              </p>
              <Link
                href="/products"
                onClick={onClose}
                className="mt-5 inline-block rounded-full border border-brand-mahogany px-6 py-2.5 text-xs font-semibold tracking-widest text-brand-mahogany uppercase transition hover:bg-brand-mahogany hover:text-white"
              >
                Tout le catalogue
              </Link>
            </div>
          ) : (
            <ul className="divide-y divide-brand-gold/15">
              {results.map((product) => {
                const { amount, currencyCode } = getProductPrice(product)
                const collection = product.collection?.title
                return (
                  <li key={product.id}>
                    <Link
                      href={`/products/${product.handle}`}
                      onClick={onClose}
                      className="flex items-center gap-4 rounded-xl p-2.5 transition hover:bg-brand-parchemin"
                    >
                      <span className="relative h-16 w-14 shrink-0 overflow-hidden rounded-lg border border-brand-gold/20 bg-white">
                        <SafeProductImage
                          src={product.thumbnail}
                          alt={product.title || "Produit"}
                          fill
                          sizes="56px"
                          className="object-cover"
                        />
                      </span>
                      <span className="flex-1">
                        <span className="block font-serif text-base font-semibold leading-tight text-brand-ink">
                          {product.title}
                        </span>
                        {collection && (
                          <span className="mt-0.5 block text-[12px] tracking-[0.18em] text-brand-gold uppercase">
                            {collection}
                          </span>
                        )}
                      </span>
                      <span className="text-sm font-semibold text-brand-mahogany">
                        {formatPrice(amount, currencyCode)}
                      </span>
                    </Link>
                  </li>
                )
              })}
            </ul>
          )}
        </div>
      </div>
    </div>
  )
}
