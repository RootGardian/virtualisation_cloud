import { Suspense } from "react"
import Image from "next/image"
import Link from "next/link"
import {
  ArrowRight,
  Award,
  Compass,
  PackageCheck,
  ShieldCheck,
  Leaf,
  Flame,
  Droplets,
  Sparkles,
} from "lucide-react"
import type { HttpTypes } from "@medusajs/types"
import { sdk } from "@/lib/medusa"
import { getActiveRegionId } from "@/lib/region"
import { OrnamentDivider } from "@/components/OrnamentDivider"
import { ProductCard } from "@/components/ProductCard"
import { NewsletterForm } from "@/components/NewsletterForm"
import { Tilt } from "@/components/Tilt"
import { Reveal } from "@/components/Reveal"
import {
  BrandEmblem,
  CornerOrnament,
  BotanicalSprig,
  FleurDeLis,
} from "@/components/Ornaments"

export const dynamic = "force-dynamic"

/* --------------------------------------------------------------------------
   Collections & Univers (cartes éditoriales générées depuis Medusa)
   -------------------------------------------------------------------------- */
async function CollectionsSection() {
  let collections: HttpTypes.StoreCollection[] = []
  let categories: HttpTypes.StoreProductCategory[] = []

  try {
    const [colRes, catRes] = await Promise.all([
      sdk.store.collection.list({ limit: 4 }),
      sdk.store.category.list({ limit: 4 }),
    ])
    collections = colRes.collections || []
    categories = catRes.product_categories || []
  } catch {
    return null
  }

  if (collections.length === 0 && categories.length === 0) {
    return null
  }

  return (
    <section id="collections" className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
      <div className="mb-12 text-center">
        <span className="eyebrow">Curations de la Maison</span>
        <h2 className="mt-3 font-serif text-3xl font-semibold text-brand-mahogany sm:text-4xl">
          Nos Univers &amp; Terroirs
        </h2>
        <OrnamentDivider className="mt-5" />
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {categories.map((cat) => (
          <Link
            key={cat.id}
            href={`/products?category=${encodeURIComponent(cat.id)}`}
            className="group relative overflow-hidden rounded-2xl border border-brand-gold/30 bg-white p-7 transition duration-300 hover:border-brand-gold hover:shadow-lg"
          >
            <FleurDeLis className="h-8 w-8 text-brand-gold/60 transition-colors group-hover:text-brand-gold" />
            <h3 className="mt-4 font-serif text-xl font-semibold text-brand-mahogany">
              {cat.name}
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-brand-taupe">
              {cat.description || "Une sélection d'exception de la maison."}
            </p>
            <span className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold tracking-[0.16em] text-brand-gold uppercase">
              Découvrir
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
            </span>
          </Link>
        ))}
        {collections.map((col) => (
          <Link
            key={col.id}
            href={`/collections/${col.handle}`}
            className="group relative overflow-hidden rounded-2xl border border-brand-mahogany/25 bg-brand-mahogany p-7 text-brand-cream transition duration-300 hover:border-brand-mahogany hover:shadow-lg"
          >
            <FleurDeLis className="h-8 w-8 text-brand-gold-light/70 transition-colors group-hover:text-brand-gold-light" />
            <h3 className="mt-4 font-serif text-xl font-semibold text-brand-gold-light">
              {col.title}
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-brand-cream/80">
              Collection signature de la maison.
            </p>
            <span className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold tracking-[0.16em] text-brand-champagne uppercase">
              Explorer
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
            </span>
          </Link>
        ))}
      </div>
    </section>
  )
}

/* --------------------------------------------------------------------------
   Sélection du Moment (grille produits)
   -------------------------------------------------------------------------- */
async function FeaturedProducts() {
  let products: HttpTypes.StoreProduct[] = []
  let errorMessage: string | null = null

  try {
    const regionId = await getActiveRegionId()

    const response = await sdk.store.product.list({
      limit: 8,
      region_id: regionId,
      fields:
        "*variants.calculated_price,+variants.inventory_quantity,*categories,*collection",
    })
    products = response.products || []
  } catch (error) {
    errorMessage =
      error instanceof Error
        ? error.message
        : "Impossible de contacter le backend Medusa."
  }

  if (errorMessage) {
    return (
      <div className="mx-auto max-w-2xl rounded-xl border border-brand-gold/40 bg-brand-cream p-6 text-center">
        <p className="font-serif text-lg font-semibold text-brand-mahogany">
          Connexion au catalogue en attente
        </p>
        <p className="mt-2 text-xs text-brand-taupe">
          Vérifiez que le backend Medusa et la clé Publishable sont bien
          configurés ({errorMessage}).
        </p>
      </div>
    )
  }

  if (products.length === 0) {
    return (
      <div className="mx-auto max-w-2xl rounded-2xl border border-brand-gold/40 bg-brand-cream p-10 text-center">
        <p className="font-serif text-2xl font-semibold text-brand-mahogany">
          La vitrine se prépare
        </p>
        <p className="mt-2 text-sm text-brand-taupe">
          Aucun produit n&apos;est encore publié. Rendez-vous dans{" "}
          <span className="font-medium text-brand-ink">Medusa Admin</span> pour
          publier vos premières créations artisanales.
        </p>
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  )
}

const PILLARS = [
  {
    icon: Leaf,
    title: "Sélection de Terroir",
    text: "Des lots choisis pour leur intensité aromatique unique.",
  },
  {
    icon: Flame,
    title: "Torréfaction & Assemblage",
    text: "Un travail de précision pour révéler chaque nuance.",
  },
  {
    icon: Droplets,
    title: "Fraîcheur Préservée",
    text: "Conditionnement hermétique et huiles essentielles intactes.",
  },
  {
    icon: ShieldCheck,
    title: "Paiement Sécurisé",
    text: "Transactions chiffrées et expédition suivie sous 24/48h.",
  },
]

export default function HomePage() {
  return (
    <div>
      {/* ==================================================================
          1. Hero Split-Screen Éditorial
          ================================================================== */}
      <section className="relative overflow-hidden border-b border-brand-gold/20 bg-brand-cream">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:gap-16 lg:py-24 lg:px-8">
          {/* Colonne gauche — narration */}
          <div className="animate-fade-up">
            <p className="eyebrow">Maison de Haute Épicerie</p>
            <h1 className="mt-5 font-serif text-4xl font-semibold leading-[1.08] text-brand-mahogany sm:text-5xl lg:text-6xl">
              L&apos;Art des Saveurs{" "}
              <em className="font-serif font-medium text-brand-gold italic">
                Rares &amp; Authentiques
              </em>
            </h1>
            <OrnamentDivider className="mt-7 max-w-xs justify-start" />
            <p className="mt-7 max-w-xl text-sm leading-relaxed text-brand-taupe sm:text-base">
              Une maison d&apos;épicerie fine dédiée aux récoltes
              d&apos;exception : épices nobles, thés de terroir, miels et
              douceurs d&apos;artisans passionnés, sélectionnés avec exigence et
              conditionnés avec soin.
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-4">
              <Link
                href="/products"
                className="btn-shine inline-flex items-center gap-2 rounded-full bg-brand-mahogany px-8 py-3.5 text-xs font-semibold tracking-[0.2em] text-white uppercase transition hover:bg-brand-mahogany-dark"
              >
                Explorer la Collection
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/notre-maison"
                className="inline-flex items-center gap-2 text-xs font-semibold tracking-[0.18em] text-brand-mahogany uppercase underline decoration-brand-gold/60 underline-offset-8 transition hover:decoration-brand-gold"
              >
                Découvrir Notre Maison
              </Link>
            </div>

            <div className="mt-10 flex flex-wrap gap-x-8 gap-y-4 border-t border-brand-gold/25 pt-7">
              {["100% Artisanal", "Origines Tracées", "Conditionnement Hermétique"].map(
                (item) => (
                  <div key={item} className="flex items-center gap-2.5">
                    <span className="flex h-6 w-6 items-center justify-center rounded-full border border-brand-gold/50 bg-white">
                      <Sparkles className="h-3 w-3 text-brand-gold" />
                    </span>
                    <span className="text-xs font-medium tracking-wide text-brand-ink">
                      {item}
                    </span>
                  </div>
                )
              )}
            </div>
          </div>

          {/* Colonne droite — médaillon encadré */}
          <Tilt max={4} scale={1.01} glare={false}>
            <div className="relative mx-auto aspect-square w-full max-w-md animate-fade-in">
            <div className="absolute inset-0 rounded-[2.5rem] border border-brand-gold" />
            <div className="absolute inset-2.5 rounded-[2.25rem] border border-brand-gold/45" />

            <CornerOrnament className="absolute -top-2 -left-2 h-14 w-14 text-brand-gold" />
            <CornerOrnament className="absolute -top-2 -right-2 h-14 w-14 -scale-x-100 text-brand-gold" />
            <CornerOrnament className="absolute -bottom-2 -left-2 h-14 w-14 -scale-y-100 text-brand-gold" />
            <CornerOrnament className="absolute -bottom-2 -right-2 h-14 w-14 -scale-x-100 -scale-y-100 text-brand-gold" />

            <div className="absolute inset-5 overflow-hidden rounded-[2rem] bg-gradient-to-br from-brand-parchemin via-brand-cream to-brand-parchemin shadow-2xl shadow-brand-ink/15">
              <BotanicalSprig className="absolute top-1/2 left-8 h-2/3 w-auto -translate-y-1/2 text-brand-gold/15" />
              <BotanicalSprig className="absolute top-1/2 right-8 h-2/3 w-auto -translate-y-1/2 -scale-x-100 text-brand-gold/15" />
              <Image
                src="/shakûr_logo.png"
                alt="Médaillon SHAKÛR ÉPICERIE"
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-contain p-12"
              />
            </div>
          </div>
          </Tilt>
        </div>
      </section>

      {/* ==================================================================
          2. Bandeau Savoir-Faire (4 piliers)
          ================================================================== */}
      <section className="border-b border-brand-gold/25 bg-white">
        <div className="mx-auto grid max-w-7xl grid-cols-1 divide-y divide-brand-gold/20 px-4 sm:px-6 md:grid-cols-4 md:divide-x md:divide-y-0 lg:px-8">
          {PILLARS.map((pillar) => (
            <div key={pillar.title} className="flex items-center gap-4 py-8 md:justify-center md:px-8">
              <div className="rounded-full border border-brand-gold/40 bg-brand-cream p-3 text-brand-gold">
                <pillar.icon className="h-5 w-5" />
              </div>
              <div>
                <h2 className="font-serif text-base font-semibold text-brand-mahogany">
                  {pillar.title}
                </h2>
                <p className="mt-0.5 text-xs text-brand-taupe">{pillar.text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ==================================================================
          3. Collections & Univers
          ================================================================== */}
      <Suspense fallback={null}>
        <CollectionsSection />
      </Suspense>

      {/* ==================================================================
          4. Sélection du Moment
          ================================================================== */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <Reveal>
          <div className="mb-12 text-center">
            <span className="eyebrow">Pièces d&apos;Épicerie Fine</span>
            <h2 className="mt-3 font-serif text-3xl font-semibold text-brand-mahogany sm:text-4xl">
              Sélection du Moment
            </h2>
            <OrnamentDivider className="mt-5" />
          </div>
        </Reveal>

        <Suspense
          fallback={
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {[...Array(4)].map((_, idx) => (
                <div
                  key={idx}
                  className="aspect-[4/5] animate-pulse rounded-2xl border border-brand-gold/20 bg-brand-cream"
                />
              ))}
            </div>
          }
        >
          <FeaturedProducts />
        </Suspense>

        <div className="mt-12 text-center">
          <Link
            href="/products"
            className="inline-flex items-center gap-2 rounded-full border border-brand-mahogany px-8 py-3 text-xs font-semibold tracking-[0.2em] text-brand-mahogany uppercase transition hover:bg-brand-mahogany hover:text-white"
          >
            Voir tout le catalogue
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      {/* ==================================================================
          5. Storytelling — L'Esprit de la Maison Shakûr
          ================================================================== */}
      <section className="overflow-hidden bg-brand-mahogany">
        <div className="mx-auto grid max-w-7xl grid-cols-1 lg:grid-cols-2">
          {/* Bloc acajou texte */}
          <div className="px-6 py-16 sm:px-10 lg:px-16 lg:py-24">
            <span className="eyebrow text-brand-champagne">L&apos;Esprit de la Maison</span>
            <h2 className="mt-4 font-serif text-3xl font-semibold leading-tight text-brand-gold-light sm:text-4xl">
              La quête patiente des producteurs &amp; des récoltes à maturité
            </h2>
            <p className="mt-6 text-sm leading-relaxed text-brand-cream/85">
              Chaque création Shakûr naît d&apos;une rencontre : celle d&apos;un
              terroir, d&apos;un artisan et d&apos;une matière première récoltée
              au sommet de son expression aromatique. Nous sélectionnons avec
              patience, assemblons avec précision et conditionnons avec le
              respect dû aux arômes.
            </p>
            <p className="mt-4 text-sm leading-relaxed text-brand-cream/85">
              Des montagnes du thé aux jardins d&apos;épices, notre maison
              cultive des relations directes et durables, pour vous offrir une
              épicerie d&apos;exception, tracée et vivante.
            </p>
            <div className="mt-9 flex flex-wrap items-center gap-6">
              <Link
                href="/notre-maison"
                className="inline-flex items-center gap-2 rounded-full border border-brand-gold-light px-7 py-3 text-xs font-semibold tracking-[0.2em] text-brand-gold-light uppercase transition hover:bg-brand-gold-light hover:text-brand-mahogany-dark"
              >
                Notre Maison
                <ArrowRight className="h-4 w-4" />
              </Link>
              <span className="font-serif text-2xl text-brand-gold-light/80 italic">
                Shakûr Épicerie
              </span>
            </div>
          </div>

          {/* Bloc emblème */}
          <div className="relative flex items-center justify-center border-t border-brand-gold/20 bg-gradient-to-br from-brand-mahogany-dark to-brand-mahogany p-12 lg:border-t-0 lg:border-l">
            <BrandEmblem className="h-72 w-72 text-brand-gold sm:h-80 sm:w-80" />
          </div>
        </div>
      </section>

      {/* ==================================================================
          6. Engagements & Newsletter privée
          ================================================================== */}
      <section className="border-b border-brand-gold/25 bg-brand-parchemin">
        <div className="mx-auto max-w-7xl px-4 py-20 text-center sm:px-6 lg:px-8">
          <span className="eyebrow">Le Cercle Shakûr</span>
          <h2 className="mt-3 font-serif text-3xl font-semibold text-brand-mahogany sm:text-4xl">
            Rejoignez notre cercle privé
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-brand-taupe">
            Accès en avant-première aux récoltes limitées, conseils de
            dégustation et invitations aux événements de la maison.
          </p>
          <div className="mt-8 flex justify-center">
            <NewsletterForm />
          </div>

          <div className="mt-12 grid max-w-4xl grid-cols-1 gap-6 sm:grid-cols-3">
            <div className="flex items-center justify-center gap-3">
              <Award className="h-5 w-5 text-brand-gold" />
              <span className="text-xs font-medium text-brand-ink">Sélection artisanale</span>
            </div>
            <div className="flex items-center justify-center gap-3">
              <Compass className="h-5 w-5 text-brand-gold" />
              <span className="text-xs font-medium text-brand-ink">Origines tracées</span>
            </div>
            <div className="flex items-center justify-center gap-3">
              <PackageCheck className="h-5 w-5 text-brand-gold" />
              <span className="text-xs font-medium text-brand-ink">Expédition préservée</span>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
