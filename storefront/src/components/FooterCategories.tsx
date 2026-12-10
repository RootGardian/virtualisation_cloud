"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import type { HttpTypes } from "@medusajs/types"
import { sdk } from "@/lib/medusa"

export function FooterCategories() {
  const [categories, setCategories] = useState<
    HttpTypes.StoreProductCategory[]
  >([])

  useEffect(() => {
    let active = true

    async function loadCategories() {
      try {
        const { product_categories } = await sdk.store.category.list({
          limit: 6,
        })
        if (active && product_categories) {
          setCategories(product_categories)
        }
      } catch {
        // Fallback silencieux si Medusa est indisponible
      }
    }

    loadCategories()
    return () => {
      active = false
    }
  }, [])

  return (
    <ul className="mt-4 space-y-2.5 text-xs text-brand-cream/80">
      <li>
        <Link
          href="/products"
          className="transition hover:text-brand-gold-light"
        >
          Tout le catalogue
        </Link>
      </li>
      {categories.map((cat) => (
        <li key={cat.id}>
          <Link
            href={`/products?category=${encodeURIComponent(cat.id)}`}
            className="transition hover:text-brand-gold-light"
          >
            {cat.name}
          </Link>
        </li>
      ))}
    </ul>
  )
}

