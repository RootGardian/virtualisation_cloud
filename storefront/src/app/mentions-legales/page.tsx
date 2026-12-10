import { OrnamentDivider } from "@/components/OrnamentDivider"

export default function MentionsLegalesPage() {
  return (
    <article className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="mb-10 text-center">
        <span className="text-[13px] font-semibold tracking-[0.25em] text-brand-gold uppercase">
          Informations Réglementaires
        </span>
        <h1 className="mt-2 font-serif text-4xl font-semibold text-brand-mahogany">
          Mentions Légales
        </h1>
        <OrnamentDivider className="mt-4" />
      </div>

      <div className="space-y-8 rounded-2xl border border-brand-gold/30 bg-brand-cream p-8 text-sm leading-relaxed text-brand-ink/85">
        <section>
          <h2 className="font-serif text-xl font-semibold text-brand-mahogany">
            1. Éditeur du site
          </h2>
          <p className="mt-2">
            Le site <strong>SHAKÛR ÉPICERIE</strong> est édité par la société{" "}
            <strong>SHAKÛR ÉPICERIE</strong> (à compléter avec votre forme
            juridique, capital social, numéro SIRET / RCS et adresse du siège
            social).
          </p>
          <p className="mt-2">
            Directeur de la publication : Le représentant légal de SHAKÛR
            ÉPICERIE.
            <br />
            E-mail : bonjour@shakur-epicerie.fr
          </p>
        </section>

        <section>
          <h2 className="font-serif text-xl font-semibold text-brand-mahogany">
            2. Hébergement
          </h2>
          <p className="mt-2">
            Le site et ses données sont hébergés sur une infrastructure cloud
            sécurisée conforme aux standards européens de protection des
            données.
          </p>
        </section>

        <section>
          <h2 className="font-serif text-xl font-semibold text-brand-mahogany">
            3. Propriété intellectuelle
          </h2>
          <p className="mt-2">
            L&apos;ensemble des éléments présents sur ce site (marque SHAKÛR
            ÉPICERIE, logos, photographies, textes, graphismes) est protégé par
            le droit de la propriété intellectuelle. Toute reproduction sans
            autorisation préalable est interdite.
          </p>
        </section>
      </div>
    </article>
  )
}

