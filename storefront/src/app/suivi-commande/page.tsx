"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { Search, Package, ChevronRight } from "lucide-react"
import { formatPrice } from "@/lib/format"
import { OrnamentDivider } from "@/components/OrnamentDivider"
import type { TrackedOrder } from "@/lib/medusa-admin"
import {
  orderStatusLabel,
  fulfillmentStatusLabel,
  paymentStatusLabel,
} from "@/lib/order-status"

const inputClass =
  "w-full rounded-lg border border-brand-gold/40 bg-white px-3.5 py-2.5 text-sm text-brand-ink placeholder:text-brand-taupe/60 focus:border-brand-mahogany focus:outline-none"

export default function SuiviCommandePage() {
  const [orderNumber, setOrderNumber] = useState("")
  const [email, setEmail] = useState("")
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<
    { order: TrackedOrder } | { error: "not_found" | "unavailable" | "server" } | null
  >(null)

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const order = params.get("order")
    const emailParam = params.get("email")
    if (order) setOrderNumber(order.startsWith("#") ? order : `#${order}`)
    if (emailParam) setEmail(emailParam)
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setResult(null)
    try {
      const res = await fetch("/api/orders/track", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ display_id: orderNumber, email }),
      })
      if (res.status === 404) {
        setResult({ error: "not_found" })
      } else if (res.status === 503) {
        setResult({ error: "unavailable" })
      } else if (!res.ok) {
        setResult({ error: "server" })
      } else {
        const data = await res.json()
        setResult({ order: data.order })
      }
    } catch {
      setResult({ error: "server" })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
      <nav
        aria-label="Fil d'Ariane"
        className="mb-8 flex items-center gap-2 text-xs text-brand-taupe"
      >
        <Link href="/" className="hover:text-brand-mahogany">
          Accueil
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="font-medium text-brand-ink">Suivi de commande</span>
      </nav>

      <div className="mb-10 text-center">
        <span className="eyebrow">Service Client</span>
        <h1 className="mt-3 font-serif text-4xl font-semibold text-brand-mahogany">
          Suivre une Commande
        </h1>
        <OrnamentDivider className="mt-5" />
        <p className="mx-auto mt-5 max-w-lg text-sm text-brand-taupe">
          Retrouvez le statut de votre commande en renseignant votre numéro de
          commande (ex. #1001) et l&apos;adresse e-mail utilisée lors de l&apos;achat.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-4 rounded-2xl border border-brand-gold/30 bg-white p-6"
      >
        <div>
          <label className="mb-1 block text-xs font-medium text-brand-ink">
            Numéro de commande
          </label>
          <input
            type="text"
            required
            value={orderNumber}
            onChange={(e) => setOrderNumber(e.target.value)}
            placeholder="#1001"
            className={inputClass}
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-brand-ink">
            Adresse e-mail
          </label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="client@exemple.fr"
            className={inputClass}
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="flex w-full items-center justify-center gap-2 rounded-full bg-brand-mahogany px-6 py-3 text-xs font-semibold tracking-widest text-white uppercase transition hover:bg-brand-mahogany-dark disabled:opacity-50"
        >
          <Search className="h-4 w-4" />
          {loading ? "Recherche en cours..." : "Retrouver ma commande"}
        </button>
      </form>

      {/* Résultat */}
      {result && "order" in result && (
        <div className="mt-8 rounded-2xl border border-brand-gold/40 bg-brand-cream p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-brand-gold/25 pb-4">
            <div>
              <p className="font-serif text-xl font-semibold text-brand-mahogany">
                Commande #{result.order.display_id}
              </p>
              <p className="text-xs text-brand-taupe">
                Passée le{" "}
                {new Date(result.order.created_at).toLocaleDateString("fr-FR", {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })}
              </p>
            </div>
            <span className="rounded-full border border-brand-gold/40 bg-white px-3 py-1 text-xs font-medium text-brand-mahogany">
              {orderStatusLabel(result.order.status)}
            </span>
          </div>

          <dl className="mt-4 grid grid-cols-1 gap-3 text-sm sm:grid-cols-3">
            <div>
              <dt className="text-[13px] tracking-wider text-brand-taupe uppercase">
                Statut
              </dt>
              <dd className="font-medium text-brand-ink">
                {orderStatusLabel(result.order.status)}
              </dd>
            </div>
            <div>
              <dt className="text-[13px] tracking-wider text-brand-taupe uppercase">
                Préparation / Livraison
              </dt>
              <dd className="font-medium text-brand-ink">
                {fulfillmentStatusLabel(result.order.fulfillment_status)}
              </dd>
            </div>
            <div>
              <dt className="text-[13px] tracking-wider text-brand-taupe uppercase">
                Paiement
              </dt>
              <dd className="font-medium text-brand-ink">
                {paymentStatusLabel(result.order.payment_status)}
              </dd>
            </div>
          </dl>

          <div className="mt-5 border-t border-brand-gold/25 pt-4">
            <p className="text-xs font-semibold tracking-wider text-brand-ink uppercase">
              Articles
            </p>
            <ul className="mt-2 divide-y divide-brand-gold/15 text-sm">
              {result.order.items.map((item, idx) => (
                <li key={idx} className="flex items-center justify-between py-2">
                  <span className="text-brand-ink">
                    {item.title} × {item.quantity}
                  </span>
                  <span className="font-medium text-brand-mahogany">
                    {formatPrice(item.total, result.order.currency_code)}
                  </span>
                </li>
              ))}
            </ul>
            <div className="mt-3 flex justify-between border-t border-brand-gold/25 pt-3 font-serif text-lg font-semibold text-brand-ink">
              <span>Total</span>
              <span className="text-brand-mahogany">
                {formatPrice(result.order.total, result.order.currency_code)}
              </span>
            </div>
          </div>
        </div>
      )}

      {result && "error" in result && (
        <div className="mt-8 rounded-2xl border border-brand-gold/40 bg-brand-cream p-8 text-center">
          <Package className="mx-auto h-8 w-8 text-brand-gold/60" />
          <p className="mt-4 font-serif text-xl font-semibold text-brand-mahogany">
            {result.error === "not_found"
              ? "Aucune commande trouvée"
              : result.error === "unavailable"
                ? "Suivi indisponible"
                : "Une erreur est survenue"}
          </p>
          <p className="mt-2 text-sm text-brand-taupe">
            {result.error === "not_found"
              ? "Vérifiez le numéro de commande et l'adresse e-mail saisis."
              : result.error === "unavailable"
                ? "Le suivi invité n'est pas encore configuré. Veuillez réessayer plus tard."
                : "Veuillez réessayer dans quelques instants."}
          </p>
        </div>
      )}
    </div>
  )
}
