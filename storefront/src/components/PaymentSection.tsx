"use client"

import { useEffect, useState } from "react"
import { loadStripe } from "@stripe/stripe-js"
import {
  Elements,
  PaymentElement,
  useStripe,
  useElements,
} from "@stripe/react-stripe-js"
import type { HttpTypes } from "@medusajs/types"
import { CreditCard, Truck, Lock } from "lucide-react"
import { sdk } from "@/lib/medusa"

const stripePublicKey =
  process.env.NEXT_PUBLIC_STRIPE_KEY ||
  process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY ||
  ""

const stripePromise = stripePublicKey ? loadStripe(stripePublicKey) : null

interface PaymentSectionProps {
  cart: HttpTypes.StoreCart
  onOrderCompleted: (order: HttpTypes.StoreOrder) => void
}

function StripePaymentForm({
  cart,
  onOrderCompleted,
}: {
  cart: HttpTypes.StoreCart
  onOrderCompleted: (order: HttpTypes.StoreOrder) => void
}) {
  const stripe = useStripe()
  const elements = useElements()
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleStripeSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!stripe || !elements) return

    setSubmitting(true)
    setError(null)

    try {
      const { error: stripeError } = await stripe.confirmPayment({
        elements,
        redirect: "if_required",
      })

      if (stripeError) {
        throw new Error(stripeError.message || "Paiement refusé par Stripe.")
      }

      const result = await sdk.store.cart.complete(cart.id)
      if (result.type === "order") {
        onOrderCompleted(result.order)
      } else {
        throw new Error("La commande n'a pas pu être finalisée.")
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Erreur lors du paiement Stripe."
      )
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleStripeSubmit} className="mt-5 space-y-4">
      <div className="rounded-xl border border-brand-gold/30 bg-white p-4">
        <PaymentElement />
      </div>
      {error && <p className="text-sm text-red-700">{error}</p>}
      <button
        type="submit"
        disabled={!stripe || submitting}
        className="flex w-full items-center justify-center gap-2 rounded-full bg-brand-mahogany px-6 py-3 text-xs font-semibold tracking-widest text-white uppercase transition hover:bg-brand-mahogany-dark disabled:opacity-50"
      >
        <Lock className="h-3.5 w-3.5" />
        {submitting ? "Paiement en cours..." : "Payer et confirmer la commande"}
      </button>
    </form>
  )
}

export function PaymentSection({ cart, onOrderCompleted }: PaymentSectionProps) {
  const [providers, setProviders] = useState<HttpTypes.StorePaymentProvider[]>(
    []
  )
  const [selectedProvider, setSelectedProvider] = useState<string>("")
  const [clientSecret, setClientSecret] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    async function loadProviders() {
      if (!cart.region_id) return
      setLoading(true)
      try {
        const { payment_providers } =
          await sdk.store.payment.listPaymentProviders({
            region_id: cart.region_id,
          })
        setProviders(payment_providers)
        if (payment_providers.length > 0) {
          setSelectedProvider(payment_providers[0].id)
        }
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Impossible de charger les moyens de paiement."
        )
      } finally {
        setLoading(false)
      }
    }
    loadProviders()
  }, [cart.region_id])

  const handleSelectProvider = async (providerId: string) => {
    setSelectedProvider(providerId)
    setError(null)
    setClientSecret(null)

    if (providerId === "pp_stripe_stripe") {
      try {
        const { payment_collection } =
          await sdk.store.payment.initiatePaymentSession(cart, {
            provider_id: providerId,
          })
        const session = payment_collection?.payment_sessions?.find(
          (s) => s.provider_id === providerId
        )
        const secret = session?.data?.client_secret as string | undefined
        if (secret) {
          setClientSecret(secret)
        } else {
          setError(
            "Session Stripe initialisée sans client_secret. Vérifiez STRIPE_API_KEY côté backend."
          )
        }
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Impossible d'initialiser le paiement Stripe."
        )
      }
    }
  }

  const handleManualConfirm = async () => {
    setSubmitting(true)
    setError(null)
    try {
      await sdk.store.payment.initiatePaymentSession(cart, {
        provider_id: "pp_system_default",
      })
      const result = await sdk.store.cart.complete(cart.id)
      if (result.type === "order") {
        onOrderCompleted(result.order)
      } else {
        throw new Error("La commande n'a pas pu être finalisée.")
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Erreur lors de la confirmation de commande."
      )
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <p className="text-sm text-brand-taupe">
        Chargement des moyens de paiement...
      </p>
    )
  }

  return (
    <div className="space-y-4">
      <div className="space-y-2.5">
        {providers.map((provider) => {
          const isStripe = provider.id === "pp_stripe_stripe"
          const isManual = provider.id === "pp_system_default"
          const label = isStripe
            ? "Carte bancaire (Stripe sécurisé)"
            : isManual
              ? "Paiement à la livraison (Espèces / Manuel)"
              : provider.id

          return (
            <label
              key={provider.id}
              className={`flex cursor-pointer items-center gap-3 rounded-xl border p-4 transition ${
                selectedProvider === provider.id
                  ? "border-brand-mahogany bg-brand-cream"
                  : "border-brand-gold/30 bg-white hover:border-brand-gold"
              }`}
            >
              <input
                type="radio"
                name="payment_provider"
                value={provider.id}
                checked={selectedProvider === provider.id}
                onChange={() => handleSelectProvider(provider.id)}
                className="accent-brand-mahogany"
              />
              {isStripe ? (
                <CreditCard className="h-4 w-4 text-brand-gold" />
              ) : (
                <Truck className="h-4 w-4 text-brand-gold" />
              )}
              <span className="text-sm font-medium text-brand-ink">
                {label}
              </span>
            </label>
          )
        })}
      </div>

      {error && <p className="text-sm text-red-700">{error}</p>}

      {selectedProvider === "pp_stripe_stripe" &&
        clientSecret &&
        stripePromise && (
          <Elements
            stripe={stripePromise}
            options={{
              clientSecret,
              appearance: {
                theme: "stripe",
                variables: {
                  colorPrimary: "#653226",
                  colorText: "#241714",
                },
              },
            }}
          >
            <StripePaymentForm
              cart={cart}
              onOrderCompleted={onOrderCompleted}
            />
          </Elements>
        )}

      {selectedProvider === "pp_stripe_stripe" && !stripePromise && (
        <p className="rounded-lg border border-amber-300 bg-amber-50 p-3 text-xs text-amber-900">
          Clé publique Stripe manquante (`NEXT_PUBLIC_STRIPE_KEY` ou
          `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`).
        </p>
      )}

      {selectedProvider === "pp_system_default" && (
        <button
          type="button"
          onClick={handleManualConfirm}
          disabled={submitting}
          className="w-full rounded-full bg-brand-mahogany px-6 py-3 text-xs font-semibold tracking-widest text-white uppercase transition hover:bg-brand-mahogany-dark disabled:opacity-50"
        >
          {submitting
            ? "Confirmation en cours..."
            : "Confirmer la commande (Paiement à la livraison)"}
        </button>
      )}
    </div>
  )
}
