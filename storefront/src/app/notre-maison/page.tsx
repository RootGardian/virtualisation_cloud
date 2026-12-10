import Link from "next/link"
import {
  ArrowRight,
  Leaf,
  Flame,
  Droplets,
  ShieldCheck,
  MapPin,
} from "lucide-react"
import { OrnamentDivider } from "@/components/OrnamentDivider"
import { BrandEmblem, BotanicalSprig, FleurDeLis } from "@/components/Ornaments"

const VALUES = [
  {
    icon: Leaf,
    title: "Sélection de Terroir",
    text: "Des matières premières récoltées à maturité, issues de terroirs préservés.",
  },
  {
    icon: Flame,
    title: "Torréfaction & Assemblage",
    text: "Un travail de précision, mené par petites séries pour révéler chaque nuance.",
  },
  {
    icon: Droplets,
    title: "Fraîcheur Préservée",
    text: "Conditionnement hermétique qui protège arômes et huiles essentielles.",
  },
  {
    icon: ShieldCheck,
    title: "Engagement Qualité",
    text: "Chaque lot est contrôlé, tracé et garanti par la maison.",
  },
]

export default function NotreMaisonPage() {
  return (
    <div>
      {/* Hero éditorial */}
      <section className="border-b border-brand-gold/25 bg-brand-cream">
        <div className="mx-auto max-w-4xl px-4 py-20 text-center sm:px-6">
          <BrandEmblem className="mx-auto h-40 w-40 text-brand-gold" />
          <span className="mt-8 block eyebrow">Notre Maison</span>
          <h1 className="mt-4 font-serif text-4xl font-semibold leading-tight text-brand-mahogany sm:text-5xl">
            L&apos;histoire d&apos;une quête de saveurs rares
          </h1>
          <OrnamentDivider className="mt-7" />
          <p className="mx-auto mt-7 max-w-2xl text-sm leading-relaxed text-brand-taupe sm:text-base">
            SHAKÛR ÉPICERIE est née d&apos;une conviction simple : les plus
            belles saveurs naissent du respect du terroir, du geste artisanal
            et du temps. Notre maison parcourt le monde à la rencontre de
            producteurs passionnés pour composer une épicerie d&apos;exception.
          </p>
        </div>
      </section>

      {/* Storytelling asymétrique */}
      <section className="bg-white">
        <div className="mx-auto grid max-w-7xl grid-cols-1 lg:grid-cols-2">
          <div className="relative flex items-center justify-center overflow-hidden bg-gradient-to-br from-brand-mahogany to-brand-mahogany-dark p-14">
            <BotanicalSprig className="absolute top-1/2 left-8 h-2/3 w-auto -translate-y-1/2 text-brand-gold/20" />
            <BotanicalSprig className="absolute top-1/2 right-8 h-2/3 w-auto -translate-y-1/2 -scale-x-100 text-brand-gold/20" />
            <div className="relative text-center text-brand-cream">
              <MapPin className="mx-auto h-8 w-8 text-brand-gold-light" />
              <p className="mt-5 font-serif text-2xl leading-relaxed text-brand-gold-light">
                « Des origines tracées aux arômes préservés, chaque création
                raconte un terroir et celles et ceux qui le cultivent. »
              </p>
            </div>
          </div>
          <div className="px-6 py-16 sm:px-10 lg:px-16">
            <span className="eyebrow">La Maison</span>
            <h2 className="mt-4 font-serif text-3xl font-semibold text-brand-mahogany">
              Le respect de la matière &amp; du geste
            </h2>
            <p className="mt-6 text-sm leading-relaxed text-brand-taupe">
              Des jardins d&apos;épices aux montagnes du thé, nous tissons des
              relations directes et durables avec nos producteurs. Nous
              sélectionnons des récoltes à maturité, assemblons avec précision
              et conditionnons dans des contenants hermétiques qui préservent
              toute la palette aromatique.
            </p>
            <p className="mt-4 text-sm leading-relaxed text-brand-taupe">
              Notre exigence : ne proposer que des créations dont nous sommes
              fiers, tracées, authentiques et prêtes à révéler leurs plus
              belles nuances à votre table.
            </p>
          </div>
        </div>
      </section>

      {/* Valeurs */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="mb-12 text-center">
          <span className="eyebrow">Nos Engagements</span>
          <h2 className="mt-3 font-serif text-3xl font-semibold text-brand-mahogany sm:text-4xl">
            L&apos;exigence au service du goût
          </h2>
          <OrnamentDivider className="mt-5" />
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {VALUES.map((value) => (
            <div
              key={value.title}
              className="rounded-2xl border border-brand-gold/30 bg-white p-7 text-center transition hover:border-brand-gold hover:shadow-lg"
            >
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-brand-gold/40 bg-brand-cream text-brand-gold">
                <value.icon className="h-5 w-5" />
              </div>
              <h3 className="mt-5 font-serif text-lg font-semibold text-brand-mahogany">
                {value.title}
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-brand-taupe">
                {value.text}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="border-t border-brand-gold/25 bg-brand-parchemin">
        <div className="mx-auto flex max-w-4xl flex-col items-center px-4 py-20 text-center sm:px-6">
          <FleurDeLis className="h-8 w-8 text-brand-gold" />
          <h2 className="mt-5 font-serif text-3xl font-semibold text-brand-mahogany sm:text-4xl">
            Découvrez nos créations d&apos;exception
          </h2>
          <p className="mt-4 max-w-xl text-sm text-brand-taupe">
            Parcourez le catalogue et laissez-vous guider par nos sélections de
            la maison.
          </p>
          <Link
            href="/products"
            className="mt-8 inline-flex items-center gap-2 rounded-full bg-brand-mahogany px-8 py-3.5 text-xs font-semibold tracking-[0.2em] text-white uppercase transition hover:bg-brand-mahogany-dark"
          >
            Explorer le catalogue
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </div>
  )
}
