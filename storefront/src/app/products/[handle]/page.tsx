import { Suspense } from "react"
import { notFound } from "next/navigation"
import type { Metadata } from "next"
import type { HttpTypes } from "@medusajs/types"
import { sdk } from "@/lib/medusa"
import { getActiveRegionId } from "@/lib/region"
import { ProductDetailClient } from "@/components/ProductDetailClient"

interface ProductPageProps {
  params: Promise<{ handle: string }>
}

const PRODUCT_FIELDS =
  "*variants.calculated_price,+variants.inventory_quantity,+variants.manage_inventory,+variants.allow_backorder,*images,*categories,*collection"

export async function generateMetadata({
  params,
}: ProductPageProps): Promise<Metadata> {
  const { handle } = await params

  try {
    const { products } = await sdk.store.product.list({
      handle,
      limit: 1,
      fields: "*thumbnail,*images",
    })
    const product = products?.[0]

    const title = product?.title
      ? `${product.title} — SHAKÛR ÉPICERIE`
      : "Produit — SHAKÛR ÉPICERIE"
    const description =
      product?.subtitle ||
      product?.description?.replace(/\s+/g, " ").trim().slice(0, 160) ||
      "Découvrez cette création d'épicerie fine de la maison Shakûr."
    const image = product?.thumbnail || product?.images?.[0]?.url

    return {
      title,
      description,
      ...(image
        ? {
            openGraph: {
              title,
              description,
              images: [image],
            },
          }
        : {}),
    }
  } catch {
    return { title: "Produit — SHAKÛR ÉPICERIE" }
  }
}

async function ProductLoader({
  params,
}: {
  params: ProductPageProps["params"]
}) {
  const { handle } = await params

  try {
    const regionId = await getActiveRegionId()

    const { products } = await sdk.store.product.list({
      handle,
      region_id: regionId,
      fields: PRODUCT_FIELDS,
    })

    const product = products?.[0]
    if (!product) {
      notFound()
    }

    // Produits associés de la même collection (ou catégorie)
    let related: HttpTypes.StoreProduct[] = []
    const relatedFilter = product.collection_id
      ? { collection_id: product.collection_id }
      : product.categories?.[0]?.id
        ? { category_id: product.categories[0].id }
        : null

    if (relatedFilter) {
      const relatedRes = await sdk.store.product.list({
        limit: 5,
        region_id: regionId,
        fields: PRODUCT_FIELDS,
        ...relatedFilter,
      })
      related = (relatedRes.products || [])
        .filter((p) => p.id !== product.id)
        .slice(0, 4)
    }

    return <ProductDetailClient product={product} relatedProducts={related} />
  } catch {
    notFound()
  }
}

export default function ProductPage({ params }: ProductPageProps) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-16 text-center text-sm text-brand-taupe">
          Chargement du produit...
        </div>
      }
    >
      <ProductLoader params={params} />
    </Suspense>
  )
}
