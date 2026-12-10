import { OrnamentDivider } from "@/components/OrnamentDivider"

export default function PolitiqueConfidentialitePage() {
  return (
    <article className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="mb-10 text-center">
        <span className="text-[13px] font-semibold tracking-[0.25em] text-brand-gold uppercase">
          Protection des Données (RGPD)
        </span>
        <h1 className="mt-2 font-serif text-4xl font-semibold text-brand-mahogany">
          Politique de Confidentialité
        </h1>
        <OrnamentDivider className="mt-4" />
      </div>

      <div className="space-y-8 rounded-2xl border border-brand-gold/30 bg-brand-cream p-8 text-sm leading-relaxed text-brand-ink/85">
        <section>
          <h2 className="font-serif text-xl font-semibold text-brand-mahogany">
            1. Données collectées
          </h2>
          <p className="mt-2">
            SHAKÛR ÉPICERIE collecte uniquement les données strictement
            nécessaires au traitement de vos commandes et à la relation client :
            nom, prénom, adresse e-mail, adresse postale et numéro de téléphone.
          </p>
        </section>

        <section>
          <h2 className="font-serif text-xl font-semibold text-brand-mahogany">
            2. Finalités &amp; Conservation
          </h2>
          <p className="mt-2">
            Vos données servent à préparer et livrer vos commandes, émettre les
            factures et répondre à vos demandes. Les données bancaires sont
            traitées exclusivement par notre prestataire certifié PCI-DSS
            (Stripe) et ne sont jamais stockées sur nos serveurs.
          </p>
        </section>

        <section>
          <h2 className="font-serif text-xl font-semibold text-brand-mahogany">
            3. Vos droits (RGPD)
          </h2>
          <p className="mt-2">
            Conformément au Règlement Général sur la Protection des Données
            (RGPD), vous disposez d&apos;un droit d&apos;accès, de
            rectification, d&apos;effacement et de portabilité de vos données.
            Pour l&apos;exercer, écrivez à{" "}
            <span className="font-medium">bonjour@shakur-epicerie.fr</span>.
          </p>
        </section>
      </div>
    </article>
  )
}

