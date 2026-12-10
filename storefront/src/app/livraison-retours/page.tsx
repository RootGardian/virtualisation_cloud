import Link from "next/link"
import { PackageCheck, RotateCcw, Truck } from "lucide-react"
import { OrnamentDivider } from "@/components/OrnamentDivider"

export default function LivraisonRetoursPage() {
  return (
    <article className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="mb-10 text-center">
        <span className="text-[13px] font-semibold tracking-[0.25em] text-brand-gold uppercase">
          Expédition &amp; Garanties
        </span>
        <h1 className="mt-2 font-serif text-4xl font-semibold text-brand-mahogany">
          Livraison &amp; Retours
        </h1>
        <OrnamentDivider className="mt-4" />
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-3 mb-10">
        <div className="rounded-2xl border border-brand-gold/30 bg-brand-cream p-6">
          <PackageCheck className="h-6 w-6 text-brand-gold" />
          <h2 className="mt-3 font-serif text-lg font-semibold text-brand-mahogany">
            Préparation sous 24/48h
          </h2>
          <p className="mt-1.5 text-xs leading-relaxed text-brand-taupe">
            Chaque commande est préparée à la main avec un conditionnement
            hermétique préservant les arômes.
          </p>
        </div>

        <div className="rounded-2xl border border-brand-gold/30 bg-brand-cream p-6">
          <Truck className="h-6 w-6 text-brand-gold" />
          <h2 className="mt-3 font-serif text-lg font-semibold text-brand-mahogany">
            Livraison Suivie
          </h2>
          <p className="mt-1.5 text-xs leading-relaxed text-brand-taupe">
            Expédition suivie en France métropolitaine et en Europe sous 2 à 4
            jours ouvrés.
          </p>
        </div>

        <div className="rounded-2xl border border-brand-gold/30 bg-brand-cream p-6">
          <RotateCcw className="h-6 w-6 text-brand-gold" />
          <h2 className="mt-3 font-serif text-lg font-semibold text-brand-mahogany">
            Retours sous 14 jours
          </h2>
          <p className="mt-1.5 text-xs leading-relaxed text-brand-taupe">
            Retour possible sous 14 jours pour tout produit non ouvert dans son
            emballage d&apos;origine.
          </p>
        </div>
      </div>

      <div className="rounded-2xl border border-brand-gold/30 bg-white p-8 text-sm leading-relaxed text-brand-ink/85 space-y-4">
        <p>
          Si un colis arrive endommagé ou non conforme, merci de contacter notre
          service client dans les 48 heures suivant la réception avec votre
          numéro de commande.
        </p>
        <Link
          href="/contact"
          className="inline-block rounded-full bg-brand-mahogany px-6 py-2.5 text-xs font-semibold tracking-widest text-white uppercase hover:bg-brand-mahogany-dark"
        >
          Contacter le service client
        </Link>
      </div>
    </article>
  )
}

