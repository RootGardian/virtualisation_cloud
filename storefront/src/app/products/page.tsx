import { Suspense } from "react"
import Link from "next/link"
import { ChevronRight } from "lucide-react"
import type { HttpTypes } from "@medusajs/types"
import { sdk } from "@/lib/medusa"
import { getActiveRegionId } from "@/lib/region"
import { OrnamentDivider } from "@/components/OrnamentDivider"
import { CatalogView } from "@/components/CatalogView"

interface ProductsPageProps {
  searchParams: Promise<{
    q?: string
    category?: string
    collection?: string
  }>
}

async function CatalogContent({
  searchParams,
}: {
  searchParams: ProductsPageProps["searchParams"]
}) {
  const resolved = await searchParams
  let products: HttpTypes.StoreProduct[] = []
  let categories: HttpTypes.StoreProductCategory[] = []
  let collections: HttpTypes.StoreCollection[] = []

  try {
    const regionId = await getActiveRegionId()

    const [prodRes, catRes, colRes] = await Promise.all([
      sdk.store.product.list({
        limit: 100,
        region_id: regionId,
        fields:
          "*variants.calculated_price,+variants.inventory_quantity,*categories,*collection",
      }),
      sdk.store.category.list({ limit: 50 }),
      sdk.store.collection.list({ limit: 50 }),
    ])

    products = prodRes.products || []
    categories = catRes.product_categories || []
    collections = colRes.collections || []
  } catch {
    // Fallback vide si Medusa indisponible
  }

  return (
    <CatalogView
      initialProducts={products}
      categories={categories}
      collections={collections}
      initialQuery={resolved.q || ""}
      initialCategory={resolved.category || ""}
      initialCollection={resolved.collection || ""}
    />
  )
}

export default function ProductsPage({ searchParams }: ProductsPageProps) {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      {/* Fil d'Ariane */}
      <nav
        aria-label="Fil d'Ariane"
        className="mb-8 flex items-center gap-2 text-xs text-brand-taupe"
      >
        <Link href="/" className="hover:text-brand-mahogany">
          Accueil
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="font-medium text-brand-ink">Catalogue</span>
      </nav>

      <div className="mb-10 text-center">
        <span className="eyebrow">SHAKÛR ÉPICERIE</span>
        <h1 className="mt-3 font-serif text-4xl font-semibold text-brand-mahogany">
          Le Catalogue de la Maison
        </h1>
        <OrnamentDivider className="mt-5" />
      </div>

      <Suspense
        fallback={
          <p className="text-center text-sm text-brand-taupe">
            Chargement du catalogue...
          </p>
        }
      >
        <CatalogContent searchParams={searchParams} />
      </Suspense>
    </div>
  )
}
