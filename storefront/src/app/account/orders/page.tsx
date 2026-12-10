"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { ChevronRight, Package, ArrowRight } from "lucide-react"
import type { HttpTypes } from "@medusajs/types"
import { sdk } from "@/lib/medusa"
import { useAuth } from "@/context/auth-context"
import { formatPrice } from "@/lib/format"
import { OrnamentDivider } from "@/components/OrnamentDivider"
import { DownloadInvoiceButton } from "@/components/DownloadInvoiceButton"
import {
  orderStatusLabel,
  fulfillmentStatusLabel,
  paymentStatusLabel,
} from "@/lib/order-status"

function StatusBadge({ label }: { label: string }) {
  const tone =
    label === "Annulée" || label === "Action requise"
      ? "border-red-200 bg-red-50 text-red-700"
      : "border-brand-gold/40 bg-brand-cream text-brand-mahogany"
  return (
    <span
      className={`inline-block rounded-full border px-2.5 py-0.5 text-[13px] font-medium ${tone}`}
    >
      {label}
    </span>
  )
}

export default function AccountOrdersPage() {
  const { customer, isLoading: authLoading } = useAuth()
  const [orders, setOrders] = useState<HttpTypes.StoreOrder[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (authLoading || !customer) return
    let active = true
    async function load() {
      setLoading(true)
      try {
        const { orders: fetched } = await sdk.store.order.list({ limit: 50 })
        if (active) setOrders(fetched || [])
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error ? err.message : "Impossible de charger les commandes."
          )
        }
      } finally {
        if (active) setLoading(false)
      }
    }
    load()
    return () => {
      active = false
    }
  }, [customer, authLoading])

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <nav
        aria-label="Fil d'Ariane"
        className="mb-8 flex items-center gap-2 text-xs text-brand-taupe"
      >
        <Link href="/" className="hover:text-brand-mahogany">
          Accueil
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <Link href="/account" className="hover:text-brand-mahogany">
          Compte
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="font-medium text-brand-ink">Mes commandes</span>
      </nav>

      <div className="mb-10 text-center">
        <span className="eyebrow">Espace Client</span>
        <h1 className="mt-3 font-serif text-4xl font-semibold text-brand-mahogany">
          Historique des Commandes
        </h1>
        <OrnamentDivider className="mt-5" />
      </div>

      {authLoading || loading ? (
        <div className="py-16 text-center text-sm text-brand-taupe">
          Chargement de vos commandes...
        </div>
      ) : !customer ? (
        <div className="mx-auto max-w-md rounded-2xl border border-brand-gold/40 bg-brand-cream p-10 text-center">
          <Package className="mx-auto h-8 w-8 text-brand-gold" />
          <p className="mt-4 font-serif text-xl font-semibold text-brand-mahogany">
            Connectez-vous pour consulter vos commandes
          </p>
          <Link
            href="/account"
            className="mt-6 inline-block rounded-full bg-brand-mahogany px-7 py-3 text-xs font-semibold tracking-widest text-white uppercase transition hover:bg-brand-mahogany-dark"
          >
            Me connecter
          </Link>
        </div>
      ) : error ? (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center text-sm text-red-700">
          {error}
        </div>
      ) : orders.length === 0 ? (
        <div className="mx-auto max-w-md rounded-2xl border border-brand-gold/40 bg-brand-cream p-10 text-center">
          <Package className="mx-auto h-8 w-8 text-brand-gold/60" />
          <p className="mt-4 font-serif text-xl font-semibold text-brand-mahogany">
            Aucune commande pour le moment
          </p>
          <Link
            href="/products"
            className="mt-6 inline-block rounded-full bg-brand-mahogany px-7 py-3 text-xs font-semibold tracking-widest text-white uppercase transition hover:bg-brand-mahogany-dark"
          >
            Découvrir le catalogue
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => {
            const currencyCode = order.currency_code || "eur"
            const itemCount =
              order.items?.reduce((sum, i) => sum + (i.quantity || 0), 0) || 0
            return (
              <div
                key={order.id}
                className="group rounded-2xl border border-brand-gold/30 bg-white p-6 transition hover:border-brand-mahogany hover:shadow-lg"
              >
                <Link
                  href={`/order/${order.id}/confirmed`}
                  className="flex flex-wrap items-center justify-between gap-3"
                >
                  <div>
                    <p className="font-serif text-lg font-semibold text-brand-mahogany">
                      Commande #{order.display_id ?? order.id}
                    </p>
                    <p className="text-xs text-brand-taupe">
                      {order.created_at
                        ? new Date(order.created_at).toLocaleDateString("fr-FR", {
                            day: "numeric",
                            month: "long",
                            year: "numeric",
                          })
                        : ""}{" "}
                      · {itemCount} article{itemCount > 1 ? "s" : ""}
                    </p>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <p className="text-sm font-semibold text-brand-ink">
                        {formatPrice(order.total, currencyCode)}
                      </p>
                      <p className="text-[13px] text-brand-taupe">
                        {paymentStatusLabel(order.payment_status)}
                      </p>
                    </div>
                    <ArrowRight className="h-4 w-4 text-brand-gold transition-transform group-hover:translate-x-1" />
                  </div>
                </Link>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-brand-gold/20 pt-4">
                  <div className="flex flex-wrap gap-2">
                    <StatusBadge label={orderStatusLabel(order.status)} />
                    <StatusBadge label={fulfillmentStatusLabel(order.fulfillment_status)} />
                  </div>
                  <DownloadInvoiceButton order={order} compact />
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
