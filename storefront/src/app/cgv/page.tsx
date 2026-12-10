import { OrnamentDivider } from "@/components/OrnamentDivider"

export default function CgvPage() {
  return (
    <article className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="mb-10 text-center">
        <span className="text-[13px] font-semibold tracking-[0.25em] text-brand-gold uppercase">
          Cadre Contractuel
        </span>
        <h1 className="mt-2 font-serif text-4xl font-semibold text-brand-mahogany">
          Conditions Générales de Vente
        </h1>
        <OrnamentDivider className="mt-4" />
      </div>

      <div className="space-y-8 rounded-2xl border border-brand-gold/30 bg-brand-cream p-8 text-sm leading-relaxed text-brand-ink/85">
        <section>
          <h2 className="font-serif text-xl font-semibold text-brand-mahogany">
            1. Objet &amp; Champ d&apos;application
          </h2>
          <p className="mt-2">
            Les présentes Conditions Générales de Vente (CGV) régissent
            l&apos;ensemble des ventes de produits d&apos;épicerie fine
            conclues sur le site <strong>SHAKÛR ÉPICERIE</strong> entre le
            vendeur et tout consommateur.
          </p>
        </section>

        <section>
          <h2 className="font-serif text-xl font-semibold text-brand-mahogany">
            2. Prix &amp; Paiement
          </h2>
          <p className="mt-2">
            Les prix sont indiqués en euros toutes taxes comprises (TTC), hors
            frais de livraison. Le règlement s&apos;effectue par carte bancaire
            via Stripe (paiement chiffré SSL) ou par paiement à la livraison
            selon les options disponibles dans votre région.
          </p>
        </section>

        <section>
          <h2 className="font-serif text-xl font-semibold text-brand-mahogany">
            3. Droit de rétractation
          </h2>
          <p className="mt-2">
            Conformément à l&apos;article L.221-18 du Code de la consommation,
            vous disposez d&apos;un délai de 14 jours à compter de la réception
            de votre commande pour exercer votre droit de rétractation, à
            l&apos;exception des denrées périssables ou des produits descellés
            après livraison pour des raisons d&apos;hygiène (article L.221-28).
          </p>
        </section>

        <section>
          <h2 className="font-serif text-xl font-semibold text-brand-mahogany">
            4. Service Client &amp; Médiation
          </h2>
          <p className="mt-2">
            Pour toute réclamation, contactez notre service client via la page{" "}
            <a href="/contact" className="underline text-brand-mahogany">
              Contact
            </a>
            . À défaut d&apos;accord amiable, le client peut recourir
            gratuitement à un médiateur de la consommation.
          </p>
        </section>
      </div>
    </article>
  )
}

