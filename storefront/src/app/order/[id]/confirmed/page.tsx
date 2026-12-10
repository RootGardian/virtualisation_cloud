import { Suspense } from "react"
import Link from "next/link"
import {
  CheckCircle2,
  MapPin,
  CreditCard,
  ArrowLeft,
  PackageSearch,
} from "lucide-react"
import type { HttpTypes } from "@medusajs/types"
import { sdk } from "@/lib/medusa"
import { formatPrice } from "@/lib/format"
import { PrintButton } from "@/components/PrintButton"
import { DownloadInvoiceButton } from "@/components/DownloadInvoiceButton"
import { paymentStatusLabel, fulfillmentStatusLabel } from "@/lib/order-status"

interface OrderConfirmedProps {
  params: Promise<{ id: string }>
}

function paymentMethodLabel(order: HttpTypes.StoreOrder): string {
  const sessions =
    order.payment_collections?.flatMap((c) => c.payment_sessions || []) || []
  const provider = sessions[0]?.provider_id
  if (provider === "pp_stripe_stripe") return "Payé par carte bancaire"
  if (provider === "pp_system_default") return "À régler à la livraison"
  return paymentStatusLabel(order.payment_status)
}

async function OrderDetails({
  params,
}: {
  params: OrderConfirmedProps["params"]
}) {
  const { id } = await params

  try {
    const { order } = await sdk.store.order.retrieve(id, {
      fields:
        "*shipping_address,*shipping_methods,*payment_collections.payment_sessions",
    })
    const currencyCode = order.currency_code || "eur"
    const address = order.shipping_address
    const displayId = order.display_id ?? order.id
    const email = order.email || ""

    const trackUrl = `/suivi-commande?order=${encodeURIComponent(
      String(displayId)
    )}&email=${encodeURIComponent(email)}`
    const createAccountUrl = `/account?register=1&email=${encodeURIComponent(
      email
    )}&first_name=${encodeURIComponent(
      address?.first_name || ""
    )}&last_name=${encodeURIComponent(address?.last_name || "")}`

    return (
      <div className="mx-auto max-w-3xl">
        {/* Barre d'actions (masquée à l'impression) */}
        <div className="no-print mb-6 flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/products"
            className="inline-flex items-center gap-2 text-xs font-medium text-brand-taupe transition hover:text-brand-mahogany"
          >
            <ArrowLeft className="h-4 w-4" />
            Continuer mes achats
          </Link>
          <div className="flex flex-wrap items-center gap-3">
            <DownloadInvoiceButton order={order} />
            <PrintButton />
          </div>
        </div>

        {/* Reçu de commande */}
        <div className="print-area rounded-2xl border border-brand-gold/40 bg-white p-8 sm:p-10">
          {/* En-tête de marque */}
          <div className="border-b border-brand-gold/30 pb-6 text-center">
            <p className="font-serif text-2xl font-semibold tracking-[0.14em] text-brand-mahogany">
              SHAKÛR
            </p>
            <p className="mt-1 font-cinzel text-[12px] font-medium tracking-[0.38em] text-brand-gold uppercase">
              É p i c e r i e
            </p>
            <p className="mt-3 text-[13px] text-brand-taupe">
              Maison de haute épicerie fine
            </p>
          </div>

          {/* Confirmation */}
          <div className="flex flex-col items-center py-6 text-center">
            <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-full border border-brand-gold bg-brand-cream text-brand-mahogany">
              <CheckCircle2 className="h-7 w-7 text-brand-gold" />
            </div>
            <h1 className="font-serif text-3xl font-semibold text-brand-mahogany">
              Commande Confirmée
            </h1>
            <p className="mt-2 text-sm text-brand-taupe">
              Commande{" "}
              <span className="font-semibold text-brand-ink">
                #{displayId}
              </span>
              {order.created_at
                ? ` · ${new Date(order.created_at).toLocaleDateString("fr-FR", {
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                  })}`
                : ""}
            </p>
          </div>

          {/* Adresse + paiement */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-brand-gold/25 bg-brand-cream p-4">
              <p className="flex items-center gap-2 text-xs font-semibold tracking-wider text-brand-mahogany uppercase">
                <MapPin className="h-4 w-4 text-brand-gold" />
                Livraison
              </p>
              {address ? (
                <div className="mt-2 text-sm leading-relaxed text-brand-ink">
                  <p className="font-medium">
                    {address.first_name} {address.last_name}
                  </p>
                  <p>
                    {address.address_1}
                    {address.address_2 ? `, ${address.address_2}` : ""}
                  </p>
                  <p>
                    {address.postal_code} {address.city}
                  </p>
                  <p>{address.country_code?.toUpperCase()}</p>
                  {address.phone && <p>{address.phone}</p>}
                </div>
              ) : (
                <p className="mt-2 text-sm text-brand-taupe">
                  Adresse non renseignée
                </p>
              )}
            </div>

            <div className="rounded-xl border border-brand-gold/25 bg-brand-cream p-4">
              <p className="flex items-center gap-2 text-xs font-semibold tracking-wider text-brand-mahogany uppercase">
                <CreditCard className="h-4 w-4 text-brand-gold" />
                Paiement
              </p>
              <div className="mt-2 text-sm text-brand-ink">
                <p className="font-medium">{paymentMethodLabel(order)}</p>
                <p className="mt-1 text-xs text-brand-taupe">
                  Statut : {paymentStatusLabel(order.payment_status)} ·{" "}
                  {fulfillmentStatusLabel(order.fulfillment_status)}
                </p>
              </div>
            </div>
          </div>

          {/* Articles */}
          <div className="mt-6">
            <h2 className="font-serif text-lg font-semibold text-brand-mahogany">
              Vos articles
            </h2>
            <ul className="mt-3 divide-y divide-brand-gold/15 text-sm">
              {order.items?.map((item) => (
                <li
                  key={item.id}
                  className="flex items-center justify-between py-2.5"
                >
                  <span className="text-brand-ink">
                    {item.title}{" "}
                    <span className="text-brand-taupe">× {item.quantity}</span>
                  </span>
                  <span className="font-medium text-brand-mahogany">
                    {formatPrice(item.total ?? item.unit_price, currencyCode)}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          {/* Totaux */}
          <div className="mt-4 border-t border-brand-gold/30 pt-4">
            <div className="space-y-2 text-sm">
              <div className="flex justify-between text-brand-taupe">
                <span>Sous-total</span>
                <span>
                  {formatPrice(order.item_subtotal ?? order.subtotal, currencyCode)}
                </span>
              </div>
              <div className="flex justify-between text-brand-taupe">
                <span>Livraison</span>
                <span>{formatPrice(order.shipping_total ?? 0, currencyCode)}</span>
              </div>
              <div className="flex justify-between text-brand-taupe">
                <span>Taxes</span>
                <span>{formatPrice(order.tax_total ?? 0, currencyCode)}</span>
              </div>
              <div className="flex justify-between border-t border-brand-gold/30 pt-3 font-serif text-lg font-semibold text-brand-ink">
                <span>Total</span>
                <span className="text-brand-mahogany">
                  {formatPrice(order.total, currencyCode)}
                </span>
              </div>
            </div>
          </div>

          {/* Note de fin */}
          <div className="mt-6 border-t border-brand-gold/25 pt-5 text-center text-[13px] text-brand-taupe">
            Merci de votre confiance — votre commande est préparée avec soin par
            la maison Shakûr.
          </div>
        </div>

        {/* Actions (masquées à l'impression) */}
        {email && (
          <div className="no-print mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Link
              href={trackUrl}
              className="inline-flex items-center justify-center gap-2 rounded-full border border-brand-mahogany px-6 py-3 text-xs font-semibold tracking-widest text-brand-mahogany uppercase transition hover:bg-brand-mahogany hover:text-white"
            >
              <PackageSearch className="h-4 w-4" />
              Suivre ma commande
            </Link>
            <Link
              href={createAccountUrl}
              className="inline-flex items-center justify-center gap-2 rounded-full bg-brand-mahogany px-6 py-3 text-xs font-semibold tracking-widest text-white uppercase transition hover:bg-brand-mahogany-dark"
            >
              Créer mon compte
            </Link>
          </div>
        )}
      </div>
    )
  } catch {
    return (
      <div className="mx-auto max-w-xl rounded-2xl border border-brand-gold/40 bg-brand-cream p-10 text-center">
        <h1 className="font-serif text-3xl font-semibold text-brand-mahogany">
          Commande enregistrée
        </h1>
        <p className="mt-3 text-sm text-brand-taupe">
          Référence : <span className="font-mono text-brand-ink">{id}</span>
        </p>
        <Link
          href="/"
          className="mt-6 inline-block rounded-full bg-brand-mahogany px-7 py-3 text-xs font-semibold tracking-widest text-white uppercase"
        >
          Retour à l&apos;accueil
        </Link>
      </div>
    )
  }
}

export default function OrderConfirmedPage({ params }: OrderConfirmedProps) {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <Suspense
        fallback={
          <p className="text-center text-sm text-brand-taupe">
            Chargement de votre confirmation...
          </p>
        }
      >
        <OrderDetails params={params} />
      </Suspense>
    </div>
  )
}
