import Link from "next/link"
import { ShieldCheck, Sparkles, Truck } from "lucide-react"
import { FooterCategories } from "@/components/FooterCategories"
import { BrandLogo } from "@/components/BrandLogo"
import { FleurDeLis } from "@/components/Ornaments"

export function Footer() {
  return (
    <footer
      id="maison"
      className="border-t border-brand-gold/40 bg-brand-mahogany text-brand-cream"
    >
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        {/* Signature de marque */}
        <div className="flex flex-col items-center text-center">
          <BrandLogo variant="dark" size="lg" withWordmark={false} />
          <p className="mt-5 max-w-xl font-serif text-lg leading-relaxed text-brand-cream/85">
            Maison de haute épicerie fine dédiée aux épices rares, thés de
            terroir et créations d&apos;artisans passionnés.
          </p>
          <FleurDeLis className="mt-6 h-6 w-6 text-brand-gold/60" />
        </div>

        {/* Bandeau réassurance */}
        <div className="mt-12 grid grid-cols-1 gap-8 border-y border-brand-gold/25 py-10 md:grid-cols-3">
          <div className="flex items-start gap-3">
            <Sparkles className="mt-0.5 h-5 w-5 shrink-0 text-brand-gold-light" />
            <div>
              <h3 className="font-serif text-base font-semibold text-brand-gold-light">
                Sélection de Terroir
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-brand-cream/75">
                Récoltes artisanales et contrôle rigoureux de chaque lot.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-brand-gold-light" />
            <div>
              <h3 className="font-serif text-base font-semibold text-brand-gold-light">
                Paiement Sécurisé
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-brand-cream/75">
                Transactions chiffrées via Stripe ou règlement à la livraison.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <Truck className="mt-0.5 h-5 w-5 shrink-0 text-brand-gold-light" />
            <div>
              <h3 className="font-serif text-base font-semibold text-brand-gold-light">
                Livraison Soignée
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-brand-cream/75">
                Conditionnement hermétique préservant arômes et fraîcheur.
              </p>
            </div>
          </div>
        </div>

        {/* Colonnes éditoriales */}
        <div className="grid grid-cols-1 gap-10 pt-12 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <h4 className="font-cinzel text-xs font-semibold tracking-[0.22em] text-brand-gold-light uppercase">
              La Maison
            </h4>
            <ul className="mt-4 space-y-2.5 text-xs text-brand-cream/80">
              <li>
                <Link href="/notre-maison" className="transition hover:text-brand-gold-light">
                  Notre histoire
                </Link>
              </li>
              <li>
                <Link href="/notre-maison" className="transition hover:text-brand-gold-light">
                  Savoir-faire &amp; engagements
                </Link>
              </li>
              <li>
                <Link href="/collections" className="transition hover:text-brand-gold-light">
                  Nos collections
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-cinzel text-xs font-semibold tracking-[0.22em] text-brand-gold-light uppercase">
              Catalogue
            </h4>
            <FooterCategories />
          </div>

          <div>
            <h4 className="font-cinzel text-xs font-semibold tracking-[0.22em] text-brand-gold-light uppercase">
              Service Client
            </h4>
            <ul className="mt-4 space-y-2.5 text-xs text-brand-cream/80">
              <li>
                <Link href="/account" className="transition hover:text-brand-gold-light">
                  Mon compte
                </Link>
              </li>
              <li>
                <Link href="/suivi-commande" className="transition hover:text-brand-gold-light">
                  Suivi de commande
                </Link>
              </li>
              <li>
                <Link href="/checkout" className="transition hover:text-brand-gold-light">
                  Finaliser ma commande
                </Link>
              </li>
              <li>
                <Link href="/livraison-retours" className="transition hover:text-brand-gold-light">
                  Livraison &amp; retours
                </Link>
              </li>
              <li>
                <Link href="/contact" className="transition hover:text-brand-gold-light">
                  Nous écrire
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-cinzel text-xs font-semibold tracking-[0.22em] text-brand-gold-light uppercase">
              L&apos;Esprit Shakûr
            </h4>
            <p className="mt-4 text-xs leading-relaxed text-brand-cream/75">
              Chaque création est conditionnée avec soin pour offrir à votre
              table une expérience sensorielle noble et authentique, des
              origines tracées aux arômes préservés.
            </p>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-brand-gold/25 pt-6 text-center sm:flex-row">
          <p className="text-[13px] text-brand-cream/60">
            © 2026 SHAKÛR ÉPICERIE — Tous droits réservés.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4 text-[13px] text-brand-cream/70">
            <Link href="/mentions-legales" className="hover:text-brand-gold-light">
              Mentions légales
            </Link>
            <Link href="/cgv" className="hover:text-brand-gold-light">
              CGV
            </Link>
            <Link href="/politique-confidentialite" className="hover:text-brand-gold-light">
              Confidentialité (RGPD)
            </Link>
            <Link href="/livraison-retours" className="hover:text-brand-gold-light">
              Livraison &amp; retours
            </Link>
          </div>
        </div>
      </div>
    </footer>
  )
}
