import { Suspense } from "react"
import Link from "next/link"
import { notFound } from "next/navigation"
import { ChevronRight } from "lucide-react"
import type { HttpTypes } from "@medusajs/types"
import { sdk } from "@/lib/medusa"
import { getActiveRegionId } from "@/lib/region"
import { OrnamentDivider } from "@/components/OrnamentDivider"
import { ProductCard } from "@/components/ProductCard"

interface CollectionPageProps {
  params: Promise<{ handle: string }>
}

const PRODUCT_FIELDS =
  "*variants.calculated_price,+variants.inventory_quantity,*categories,*collection"

async function CollectionLoader({
  params,
}: {
  params: CollectionPageProps["params"]
}) {
  const { handle } = await params

  try {
    const { collections } = await sdk.store.collection.list({ limit: 100 })
    const collection = (collections || []).find((c) => c.handle === handle)
    if (!collection) {
      notFound()
    }

    const regionId = await getActiveRegionId()

    const { products } = await sdk.store.product.list({
      collection_id: collection.id,
      limit: 100,
      region_id: regionId,
      fields: PRODUCT_FIELDS,
    })

    return <CollectionView collection={collection} products={products || []} />
  } catch {
    notFound()
  }
}

function CollectionView({
  collection,
  products,
}: {
  collection: HttpTypes.StoreCollection
  products: HttpTypes.StoreProduct[]
}) {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <nav
        aria-label="Fil d'Ariane"
        className="mb-8 flex items-center gap-2 text-xs text-brand-taupe"
      >
        <Link href="/" className="hover:text-brand-mahogany">
          Accueil
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <Link href="/collections" className="hover:text-brand-mahogany">
          Collections
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="font-medium text-brand-ink">{collection.title}</span>
      </nav>

      <div className="mb-12 text-center">
        <span className="eyebrow">Collection</span>
        <h1 className="mt-3 font-serif text-4xl font-semibold text-brand-mahogany">
          {collection.title}
        </h1>
        <OrnamentDivider className="mt-5" />
        <p className="mx-auto mt-5 max-w-xl text-sm text-brand-taupe">
          {products.length > 0
            ? `${products.length} création${products.length > 1 ? "s" : ""} dans cette collection`
            : "Une sélection signature de la maison."}
        </p>
      </div>

      {products.length === 0 ? (
        <div className="mx-auto max-w-xl rounded-2xl border border-brand-gold/40 bg-brand-cream p-14 text-center">
          <p className="font-serif text-2xl font-semibold text-brand-mahogany">
            Cette collection se prépare
          </p>
          <Link
            href="/products"
            className="mt-6 inline-block rounded-full bg-brand-mahogany px-7 py-3 text-xs font-semibold tracking-widest text-white uppercase transition hover:bg-brand-mahogany-dark"
          >
            Voir le catalogue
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

export default function CollectionPage({ params }: CollectionPageProps) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-16 text-center text-sm text-brand-taupe">
          Chargement de la collection...
        </div>
      }
    >
      <CollectionLoader params={params} />
    </Suspense>
  )
}
