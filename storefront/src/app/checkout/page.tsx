"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import type { HttpTypes } from "@medusajs/types"
import { CheckCircle2, ArrowLeft } from "lucide-react"
import { sdk } from "@/lib/medusa"
import { useCart } from "@/context/cart-context"
import { useAuth } from "@/context/auth-context"
import { useToast } from "@/context/toast-context"
import { formatPrice } from "@/lib/format"
import { OrnamentDivider } from "@/components/OrnamentDivider"
import { PaymentSection } from "@/components/PaymentSection"
import { SafeProductImage } from "@/components/SafeProductImage"

export default function CheckoutPage() {
  const router = useRouter()
  const { cart, refreshCart, clearCart } = useCart()
  const { customer, register, login } = useAuth()
  const { toast } = useToast()

  const [step, setStep] = useState<1 | 2 | 3>(1)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const [email, setEmail] = useState(cart?.email || "")
  const [firstName, setFirstName] = useState(
    cart?.shipping_address?.first_name || ""
  )
  const [lastName, setLastName] = useState(
    cart?.shipping_address?.last_name || ""
  )
  const [address1, setAddress1] = useState(
    cart?.shipping_address?.address_1 || ""
  )
  const [city, setCity] = useState(cart?.shipping_address?.city || "")
  const [postalCode, setPostalCode] = useState(
    cart?.shipping_address?.postal_code || ""
  )
  const [phone, setPhone] = useState(cart?.shipping_address?.phone || "")
  const [createAccount, setCreateAccount] = useState(false)
  const [password, setPassword] = useState("")

  const [shippingOptions, setShippingOptions] = useState<
    HttpTypes.StoreCartShippingOption[]
  >([])
  const [selectedShippingId, setSelectedShippingId] = useState("")

  if (!cart || !cart.items || cart.items.length === 0) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center">
        <h1 className="font-serif text-3xl font-semibold text-brand-mahogany">
          Votre panier est vide
        </h1>
        <p className="mt-3 text-sm text-brand-taupe">
          Ajoutez des articles à votre panier avant de passer commande.
        </p>
        <Link
          href="/products"
          className="mt-7 inline-block rounded-full bg-brand-mahogany px-7 py-3 text-xs font-semibold tracking-widest text-white uppercase hover:bg-brand-mahogany-dark"
        >
          Découvrir le catalogue
        </Link>
      </div>
    )
  }

  const currencyCode = cart.currency_code || "eur"

  const handleSaveAddress = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setError(null)
    try {
      const address = {
        first_name: firstName,
        last_name: lastName,
        address_1: address1,
        city,
        postal_code: postalCode,
        country_code: "fr",
        phone,
      }

      // Création / liaison du compte client si demandé (ou déjà connecté).
      let isAuthenticated = Boolean(customer)
      if (createAccount && !customer) {
        const regResult = await register({
          email,
          password,
          first_name: firstName,
          last_name: lastName,
        })
        if (regResult.ok) {
          isAuthenticated = true
          toast("Compte Shakûr créé avec succès")
        } else {
          // L'email existe peut-être déjà : on tente une simple connexion.
          const loginResult = await login(email, password)
          if (!loginResult.ok) {
            setError(
              regResult.error ||
                "Impossible de créer le compte. Cet email est peut-être déjà utilisé."
            )
            return
          }
          isAuthenticated = true
          toast("Connecté à votre compte existant")
        }
      }

      await sdk.store.cart.update(cart.id, {
        email,
        shipping_address: address,
        billing_address: address,
      })

      // Lie le panier invité au compte pour que la commande apparaisse dans l'historique.
      if (isAuthenticated) {
        try {
          await sdk.store.cart.transferCart(cart.id)
        } catch {
          // non bloquant — la commande restera une commande invité
        }
      }

      await refreshCart()

      const { shipping_options } =
        await sdk.store.fulfillment.listCartOptions({
          cart_id: cart.id,
        })
      setShippingOptions(shipping_options || [])
      if (shipping_options?.length > 0) {
        setSelectedShippingId(shipping_options[0].id)
      }
      setStep(2)
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Impossible d'enregistrer l'adresse."
      )
    } finally {
      setSaving(false)
    }
  }

  const handleSaveShipping = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedShippingId) {
      setError("Veuillez sélectionner un mode de livraison.")
      return
    }
    setSaving(true)
    setError(null)
    try {
      await sdk.store.cart.addShippingMethod(cart.id, {
        option_id: selectedShippingId,
      })
      await refreshCart()
      setStep(3)
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Impossible d'appliquer le mode de livraison."
      )
    } finally {
      setSaving(false)
    }
  }

  const handleOrderCompleted = (order: HttpTypes.StoreOrder) => {
    clearCart()
    // Envoie l'email de confirmation de commande (non bloquant)
    fetch("/api/orders/confirm-email", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ order_id: order.id }),
    }).catch(() => {})
    router.push(`/order/${order.id}/confirmed`)
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <Link
        href="/products"
        className="mb-6 inline-flex items-center gap-2 text-xs font-medium text-brand-taupe hover:text-brand-mahogany"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Continuer mes achats
      </Link>

      <div className="mb-10 text-center">
        <h1 className="font-serif text-4xl font-semibold text-brand-mahogany">
          Finaliser votre commande
        </h1>
        <OrnamentDivider className="mt-4" />
      </div>

      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
        {/* Colonne gauche : 3 étapes */}
        <div className="space-y-6 lg:col-span-7">
          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
              {error}
            </div>
          )}

          {/* Étape 1 : Adresse */}
          <div className="rounded-2xl border border-brand-gold/30 bg-brand-cream p-6">
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-xl font-semibold text-brand-mahogany">
                1. Informations &amp; Adresse de livraison
              </h2>
              {step > 1 && (
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="inline-flex items-center gap-1 text-xs font-medium text-brand-gold hover:text-brand-mahogany"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  Modifier
                </button>
              )}
            </div>

            {step === 1 && (
              <form onSubmit={handleSaveAddress} className="mt-5 space-y-4">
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
                    className="w-full rounded-lg border border-brand-gold/40 bg-white px-3.5 py-2.5 text-sm focus:border-brand-mahogany focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-medium text-brand-ink">
                      Prénom
                    </label>
                    <input
                      type="text"
                      required
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                      className="w-full rounded-lg border border-brand-gold/40 bg-white px-3.5 py-2.5 text-sm focus:border-brand-mahogany focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-brand-ink">
                      Nom
                    </label>
                    <input
                      type="text"
                      required
                      value={lastName}
                      onChange={(e) => setLastName(e.target.value)}
                      className="w-full rounded-lg border border-brand-gold/40 bg-white px-3.5 py-2.5 text-sm focus:border-brand-mahogany focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-medium text-brand-ink">
                    Adresse postale
                  </label>
                  <input
                    type="text"
                    required
                    value={address1}
                    onChange={(e) => setAddress1(e.target.value)}
                    className="w-full rounded-lg border border-brand-gold/40 bg-white px-3.5 py-2.5 text-sm focus:border-brand-mahogany focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-medium text-brand-ink">
                      Code postal
                    </label>
                    <input
                      type="text"
                      required
                      value={postalCode}
                      onChange={(e) => setPostalCode(e.target.value)}
                      className="w-full rounded-lg border border-brand-gold/40 bg-white px-3.5 py-2.5 text-sm focus:border-brand-mahogany focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-brand-ink">
                      Ville
                    </label>
                    <input
                      type="text"
                      required
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      className="w-full rounded-lg border border-brand-gold/40 bg-white px-3.5 py-2.5 text-sm focus:border-brand-mahogany focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-medium text-brand-ink">
                    Téléphone
                  </label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full rounded-lg border border-brand-gold/40 bg-white px-3.5 py-2.5 text-sm focus:border-brand-mahogany focus:outline-none"
                  />
                </div>

                {/* Création de compte optionnelle */}
                {!customer && (
                  <div className="rounded-xl border border-brand-gold/30 bg-brand-cream p-4">
                    <label className="flex cursor-pointer items-start gap-3">
                      <input
                        type="checkbox"
                        checked={createAccount}
                        onChange={(e) => setCreateAccount(e.target.checked)}
                        className="mt-0.5 accent-brand-mahogany"
                      />
                      <span>
                        <span className="block text-sm font-semibold text-brand-ink">
                          Créer mon compte Shakûr
                        </span>
                        <span className="mt-0.5 block text-xs text-brand-taupe">
                          Retrouvez vos commandes, vos adresses et suivez vos
                          livraisons.
                        </span>
                      </span>
                    </label>

                    {createAccount && (
                      <div className="mt-3">
                        <label className="mb-1 block text-xs font-medium text-brand-ink">
                          Mot de passe (8 caractères minimum)
                        </label>
                        <input
                          type="password"
                          required
                          minLength={8}
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          autoComplete="new-password"
                          className="w-full rounded-lg border border-brand-gold/40 bg-white px-3.5 py-2.5 text-sm focus:border-brand-mahogany focus:outline-none"
                        />
                      </div>
                    )}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={saving}
                  className="w-full rounded-full bg-brand-mahogany px-6 py-3 text-xs font-semibold tracking-widest text-white uppercase transition hover:bg-brand-mahogany-dark disabled:opacity-50"
                >
                  {saving ? "Enregistrement..." : "Continuer vers la livraison"}
                </button>
              </form>
            )}
          </div>

          {/* Étape 2 : Mode de livraison */}
          <div className="rounded-2xl border border-brand-gold/30 bg-brand-cream p-6">
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-xl font-semibold text-brand-mahogany">
                2. Mode de livraison
              </h2>
              {step > 2 && (
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="inline-flex items-center gap-1 text-xs font-medium text-brand-gold hover:text-brand-mahogany"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  Modifier
                </button>
              )}
            </div>

            {step === 2 && (
              <form onSubmit={handleSaveShipping} className="mt-5 space-y-4">
                {shippingOptions.length === 0 ? (
                  <p className="text-sm text-brand-taupe">
                    Aucune option de livraison configurée pour cette région
                    dans Medusa Admin.
                  </p>
                ) : (
                  <div className="space-y-2.5">
                    {shippingOptions.map((option) => (
                      <label
                        key={option.id}
                        className={`flex cursor-pointer items-center justify-between rounded-xl border p-4 transition ${
                          selectedShippingId === option.id
                            ? "border-brand-mahogany bg-white"
                            : "border-brand-gold/30 bg-white/60 hover:border-brand-gold"
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <input
                            type="radio"
                            name="shipping_option"
                            value={option.id}
                            checked={selectedShippingId === option.id}
                            onChange={() => setSelectedShippingId(option.id)}
                            className="accent-brand-mahogany"
                          />
                          <span className="text-sm font-medium text-brand-ink">
                            {option.name}
                          </span>
                        </div>
                        <span className="text-sm font-semibold text-brand-mahogany">
                          {formatPrice(option.amount, currencyCode)}
                        </span>
                      </label>
                    ))}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={saving || shippingOptions.length === 0}
                  className="w-full rounded-full bg-brand-mahogany px-6 py-3 text-xs font-semibold tracking-widest text-white uppercase transition hover:bg-brand-mahogany-dark disabled:opacity-50"
                >
                  {saving ? "Validation..." : "Continuer vers le paiement"}
                </button>
              </form>
            )}
          </div>

          {/* Étape 3 : Paiement */}
          <div className="rounded-2xl border border-brand-gold/30 bg-brand-cream p-6">
            <h2 className="font-serif text-xl font-semibold text-brand-mahogany">
              3. Paiement &amp; Validation
            </h2>
            {step === 3 && (
              <div className="mt-5">
                <PaymentSection
                  cart={cart}
                  onOrderCompleted={handleOrderCompleted}
                />
              </div>
            )}
          </div>
        </div>

        {/* Colonne droite : Récapitulatif */}
        <aside className="lg:col-span-5">
          <div className="sticky top-28 rounded-2xl border border-brand-gold/40 bg-brand-cream p-6">
            <h2 className="font-serif text-2xl font-semibold text-brand-mahogany">
              Récapitulatif
            </h2>

            <ul className="mt-5 divide-y divide-brand-gold/20">
              {cart.items.map((item) => (
                <li key={item.id} className="flex items-center gap-4 py-3.5">
                  <div className="relative h-16 w-14 shrink-0 overflow-hidden rounded-lg bg-white">
                    <SafeProductImage
                      src={item.thumbnail}
                      alt={item.title || "Article"}
                      fill
                      sizes="56px"
                      className="object-cover"
                    />
                  </div>
                  <div className="flex-1">
                    <p className="font-serif text-sm font-semibold text-brand-ink">
                      {item.product_title || item.title}
                    </p>
                    <p className="text-xs text-brand-taupe">
                      Qté : {item.quantity}
                    </p>
                  </div>
                  <span className="text-sm font-semibold text-brand-mahogany">
                    {formatPrice(item.total ?? item.unit_price, currencyCode)}
                  </span>
                </li>
              ))}
            </ul>

            <div className="mt-5 space-y-2 border-t border-brand-gold/30 pt-4 text-sm">
              <div className="flex justify-between text-brand-taupe">
                <span>Sous-total</span>
                <span>{formatPrice(cart.subtotal, currencyCode)}</span>
              </div>
              <div className="flex justify-between text-brand-taupe">
                <span>Livraison</span>
                <span>{formatPrice(cart.shipping_total ?? 0, currencyCode)}</span>
              </div>
              <div className="flex justify-between border-t border-brand-gold/30 pt-3 font-serif text-lg font-semibold text-brand-ink">
                <span>Total</span>
                <span className="text-brand-mahogany">
                  {formatPrice(cart.total, currencyCode)}
                </span>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  )
}

