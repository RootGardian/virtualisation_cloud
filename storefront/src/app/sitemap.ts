import type { MetadataRoute } from "next"
import { sdk } from "@/lib/medusa"

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${BASE_URL}/`, changeFrequency: "weekly", priority: 1 },
    { url: `${BASE_URL}/products`, changeFrequency: "weekly", priority: 0.9 },
    { url: `${BASE_URL}/collections`, changeFrequency: "weekly", priority: 0.8 },
    { url: `${BASE_URL}/notre-maison`, changeFrequency: "monthly", priority: 0.5 },
    { url: `${BASE_URL}/suivi-commande`, changeFrequency: "monthly", priority: 0.3 },
  ]

  try {
    const [prodRes, colRes] = await Promise.all([
      sdk.store.product.list({ limit: 100, fields: "id,handle,updated_at" }),
      sdk.store.collection.list({ limit: 100 }),
    ])

    const productRoutes: MetadataRoute.Sitemap = (prodRes.products || []).map(
      (p) => ({
        url: `${BASE_URL}/products/${p.handle}`,
        lastModified: p.updated_at ? new Date(p.updated_at) : new Date(),
        changeFrequency: "weekly",
        priority: 0.7,
      })
    )

    const collectionRoutes: MetadataRoute.Sitemap = (
      colRes.collections || []
    ).map((c) => ({
      url: `${BASE_URL}/collections/${c.handle}`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.6,
    }))

    return [...staticRoutes, ...productRoutes, ...collectionRoutes]
  } catch {
    return staticRoutes
  }
}
