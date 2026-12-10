"use client"

import { useMemo, useState } from "react"
import { Search, SlidersHorizontal } from "lucide-react"
import type { HttpTypes } from "@medusajs/types"
import { ProductCard } from "@/components/ProductCard"
import { getProductPrice } from "@/lib/format"

type SortKey = "default" | "newest" | "price-asc" | "price-desc"

interface CatalogViewProps {
  initialProducts: HttpTypes.StoreProduct[]
  categories: HttpTypes.StoreProductCategory[]
  collections: HttpTypes.StoreCollection[]
  initialQuery?: string
  initialCategory?: string
  initialCollection?: string
}

function isProductInStock(product: HttpTypes.StoreProduct): boolean {
  const variants = product.variants || []
  if (variants.length === 0) return true
  return variants.some(
    (v) =>
      v.manage_inventory === false ||
      v.allow_backorder ||
      (v.inventory_quantity ?? 0) > 0
  )
}

export function CatalogView({
  initialProducts,
  categories,
  collections,
  initialQuery = "",
  initialCategory = "",
  initialCollection = "",
}: CatalogViewProps) {
  const [query, setQuery] = useState(initialQuery)
  const [selectedCategory, setSelectedCategory] = useState(initialCategory)
  const [selectedCollection, setSelectedCollection] =
    useState(initialCollection)
  const [inStockOnly, setInStockOnly] = useState(false)
  const [sortBy, setSortBy] = useState<SortKey>("default")

  const filteredProducts = useMemo(() => {
    const q = query.trim().toLowerCase()

    let list = initialProducts.filter((p) => {
      const matchesQuery =
        !q ||
        p.title?.toLowerCase().includes(q) ||
        p.subtitle?.toLowerCase().includes(q) ||
        p.description?.toLowerCase().includes(q)

      const matchesCategory =
        !selectedCategory ||
        p.categories?.some((c) => c.id === selectedCategory)

      const matchesCollection =
        !selectedCollection || p.collection_id === selectedCollection

      const matchesStock = !inStockOnly || isProductInStock(p)

      return matchesQuery && matchesCategory && matchesCollection && matchesStock
    })

    if (sortBy === "price-asc") {
      list = [...list].sort((a, b) => {
        const pa = getProductPrice(a).amount ?? Number.MAX_SAFE_INTEGER
        const pb = getProductPrice(b).amount ?? Number.MAX_SAFE_INTEGER
        return pa - pb
      })
    } else if (sortBy === "price-desc") {
      list = [...list].sort((a, b) => {
        const pa = getProductPrice(a).amount ?? 0
        const pb = getProductPrice(b).amount ?? 0
        return pb - pa
      })
    } else if (sortBy === "newest") {
      list = [...list].sort((a, b) => {
        const da = a.created_at ? new Date(a.created_at).getTime() : 0
        const db = b.created_at ? new Date(b.created_at).getTime() : 0
        return db - da
      })
    }

    return list
  }, [
    initialProducts,
    query,
    selectedCategory,
    selectedCollection,
    inStockOnly,
    sortBy,
  ])

  return (
    <div>
      {/* Barre de filtres */}
      <div className="mb-8 rounded-2xl border border-brand-gold/30 bg-white p-5 shadow-sm">
        <div className="flex flex-col gap-4">
          <div className="relative flex-1">
            <Search className="absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-brand-taupe" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Rechercher par nom ou saveur..."
              className="w-full rounded-full border border-brand-gold/40 bg-brand-cream py-2.5 pr-4 pl-10 text-sm text-brand-ink placeholder:text-brand-taupe/70 focus:border-brand-mahogany focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {categories.length > 0 && (
              <select
                aria-label="Filtrer par catégorie"
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="rounded-full border border-brand-gold/40 bg-brand-cream px-4 py-2 text-xs font-medium text-brand-ink focus:border-brand-mahogany focus:outline-none"
              >
                <option value="">Toutes les catégories</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            )}

            {collections.length > 0 && (
              <select
                aria-label="Filtrer par collection"
                value={selectedCollection}
                onChange={(e) => setSelectedCollection(e.target.value)}
                className="rounded-full border border-brand-gold/40 bg-brand-cream px-4 py-2 text-xs font-medium text-brand-ink focus:border-brand-mahogany focus:outline-none"
              >
                <option value="">Toutes les collections</option>
                {collections.map((col) => (
                  <option key={col.id} value={col.id}>
                    {col.title}
                  </option>
                ))}
              </select>
            )}

            <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-brand-gold/40 bg-brand-cream px-4 py-2 text-xs font-medium text-brand-ink">
              <input
                type="checkbox"
                checked={inStockOnly}
                onChange={(e) => setInStockOnly(e.target.checked)}
                className="accent-brand-mahogany"
              />
              En stock uniquement
            </label>

            <div className="flex items-center gap-2 rounded-full border border-brand-gold/40 bg-brand-cream px-4 py-2">
              <SlidersHorizontal className="h-3.5 w-3.5 text-brand-gold" />
              <select
                aria-label="Trier les produits"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortKey)}
                className="bg-transparent text-xs font-medium text-brand-ink focus:outline-none"
              >
                <option value="default">Tri : Pertinence</option>
                <option value="newest">Nouveautés</option>
                <option value="price-asc">Prix croissant</option>
                <option value="price-desc">Prix décroissant</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Compteur */}
      <p className="mb-6 text-xs tracking-wide text-brand-taupe">
        {filteredProducts.length}{" "}
        {filteredProducts.length > 1 ? "créations" : "création"} trouvée
        {filteredProducts.length > 1 ? "s" : ""}
      </p>

      {/* Résultats */}
      {filteredProducts.length === 0 ? (
        <div className="rounded-2xl border border-brand-gold/30 bg-brand-cream p-14 text-center">
          <p className="font-serif text-2xl font-semibold text-brand-mahogany">
            Aucune création trouvée
          </p>
          <p className="mt-2 text-sm text-brand-taupe">
            Essayez de modifier vos filtres ou votre recherche pour découvrir
            d&apos;autres trésors de la maison.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {filteredProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  )
}
