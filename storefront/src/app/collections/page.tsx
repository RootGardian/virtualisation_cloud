import { Suspense } from "react"
import Link from "next/link"
import { ChevronRight, ArrowRight } from "lucide-react"
import type { HttpTypes } from "@medusajs/types"
import { sdk } from "@/lib/medusa"
import { OrnamentDivider } from "@/components/OrnamentDivider"
import { FleurDeLis } from "@/components/Ornaments"

async function CollectionsList() {
  let collections: HttpTypes.StoreCollection[] = []
  const counts: Record<string, number> = {}

  try {
    const [colRes, prodRes] = await Promise.all([
      sdk.store.collection.list({ limit: 100 }),
      sdk.store.product.list({ limit: 100, fields: "id,collection_id" }),
    ])
    collections = colRes.collections || []
    for (const p of prodRes.products || []) {
      if (p.collection_id) {
        counts[p.collection_id] = (counts[p.collection_id] || 0) + 1
      }
    }
  } catch {
    // Fallback vide si Medusa indisponible
  }

  if (collections.length === 0) {
    return (
      <div className="mx-auto max-w-xl rounded-2xl border border-brand-gold/40 bg-brand-cream p-14 text-center">
        <p className="font-serif text-2xl font-semibold text-brand-mahogany">
          Les collections se préparent
        </p>
        <p className="mt-2 text-sm text-brand-taupe">
          Nos premières curations arrivent bientôt. Découvrez le catalogue
          complet en attendant.
        </p>
        <Link
          href="/products"
          className="mt-6 inline-block rounded-full bg-brand-mahogany px-7 py-3 text-xs font-semibold tracking-widest text-white uppercase transition hover:bg-brand-mahogany-dark"
        >
          Voir le catalogue
        </Link>
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {collections.map((col) => {
        const count = counts[col.id] || 0
        return (
          <Link
            key={col.id}
            href={`/collections/${col.handle}`}
            className="group relative overflow-hidden rounded-2xl border border-brand-gold/30 bg-white p-8 transition duration-300 hover:border-brand-mahogany hover:shadow-xl"
          >
            <FleurDeLis className="h-9 w-9 text-brand-gold/60 transition-colors group-hover:text-brand-gold" />
            <h2 className="mt-5 font-serif text-2xl font-semibold text-brand-mahogany">
              {col.title}
            </h2>
            <p className="mt-2 text-xs text-brand-taupe">
              {count > 0
                ? `${count} création${count > 1 ? "s" : ""}`
                : "Collection signature"}
            </p>
            <span className="mt-6 inline-flex items-center gap-1.5 text-xs font-semibold tracking-[0.16em] text-brand-gold uppercase">
              Explorer
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
            </span>
          </Link>
        )
      })}
    </div>
  )
}

export default function CollectionsPage() {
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
        <span className="font-medium text-brand-ink">Collections</span>
      </nav>

      <div className="mb-12 text-center">
        <span className="eyebrow">Curations de la Maison</span>
        <h1 className="mt-3 font-serif text-4xl font-semibold text-brand-mahogany">
          Nos Collections
        </h1>
        <OrnamentDivider className="mt-5" />
        <p className="mx-auto mt-5 max-w-xl text-sm text-brand-taupe">
          Des univers composés avec soin pour vous guider vers les saveurs les
          plus rares et les plus belles découvertes.
        </p>
      </div>

      <Suspense
        fallback={
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[...Array(3)].map((_, idx) => (
              <div
                key={idx}
                className="h-56 animate-pulse rounded-2xl border border-brand-gold/20 bg-brand-cream"
              />
            ))}
          </div>
        }
      >
        <CollectionsList />
      </Suspense>
    </div>
  )
}
