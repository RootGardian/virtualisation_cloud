"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  ChevronRight,
  User,
  Package,
  LogOut,
  Plus,
  Trash2,
  Pencil,
  MapPin,
} from "lucide-react"
import type { HttpTypes } from "@medusajs/types"
import { useAuth } from "@/context/auth-context"
import { useToast } from "@/context/toast-context"
import { OrnamentDivider } from "@/components/OrnamentDivider"
import { FleurDeLis } from "@/components/Ornaments"

const inputClass =
  "w-full rounded-lg border border-brand-gold/40 bg-white px-3.5 py-2.5 text-sm text-brand-ink placeholder:text-brand-taupe/60 focus:border-brand-mahogany focus:outline-none"

const labelClass = "mb-1 block text-xs font-medium text-brand-ink"

interface AddressFormState {
  id?: string
  address_name: string
  first_name: string
  last_name: string
  address_1: string
  address_2: string
  city: string
  postal_code: string
  country_code: string
  phone: string
}

const EMPTY_ADDRESS: AddressFormState = {
  address_name: "",
  first_name: "",
  last_name: "",
  address_1: "",
  address_2: "",
  city: "",
  postal_code: "",
  country_code: "fr",
  phone: "",
}

export default function AccountPage() {
  const { customer, isLoading } = useAuth()

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <nav
        aria-label="Fil d'Ariane"
        className="mb-8 flex items-center gap-2 text-xs text-brand-taupe"
      >
        <Link href="/" className="hover:text-brand-mahogany">
          Accueil
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="font-medium text-brand-ink">Compte client</span>
      </nav>

      <div className="mb-10 text-center">
        <span className="eyebrow">Espace Client</span>
        <h1 className="mt-3 font-serif text-4xl font-semibold text-brand-mahogany">
          Mon Compte
        </h1>
        <OrnamentDivider className="mt-5" />
      </div>

      {isLoading ? (
        <div className="py-16 text-center text-sm text-brand-taupe">
          Chargement de votre espace...
        </div>
      ) : customer ? (
        <ProfileView customer={customer} />
      ) : (
        <AuthView />
      )}
    </div>
  )
}

/* --------------------------------------------------------------------------
   Connexion / Inscription
   -------------------------------------------------------------------------- */
function AuthView() {
  const { login, register } = useAuth()
  const { toast } = useToast()
  const router = useRouter()
  const [mode, setMode] = useState<"login" | "register">("login")
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [firstName, setFirstName] = useState("")
  const [lastName, setLastName] = useState("")

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const emailParam = params.get("email")
    const firstNameParam = params.get("first_name")
    const lastNameParam = params.get("last_name")
    const registerParam = params.get("register")
    if (emailParam) setEmail(emailParam)
    if (firstNameParam) setFirstName(firstNameParam)
    if (lastNameParam) setLastName(lastNameParam)
    if (registerParam === "1") setMode("register")
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitting(true)
    setError(null)

    const result =
      mode === "login"
        ? await login(email, password)
        : await register({
            email,
            password,
            first_name: firstName,
            last_name: lastName,
          })

    setSubmitting(false)
    if (result.ok) {
      toast("Bienvenue dans votre espace Shakûr")
      router.refresh()
    } else {
      setError(result.error || "Une erreur est survenue.")
    }
  }

  return (
    <div className="mx-auto max-w-md">
      <div className="overflow-hidden rounded-2xl border border-brand-gold/30 bg-white shadow-sm">
        <div className="grid grid-cols-2 border-b border-brand-gold/25">
          {(["login", "register"] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => {
                setMode(m)
                setError(null)
              }}
              className={`py-3.5 text-xs font-semibold tracking-[0.16em] uppercase transition ${
                mode === m
                  ? "bg-brand-mahogany text-white"
                  : "text-brand-taupe hover:bg-brand-cream"
              }`}
            >
              {m === "login" ? "Connexion" : "Inscription"}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-6">
          {mode === "register" && (
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className={labelClass}>Prénom</label>
                <input
                  type="text"
                  required
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Nom</label>
                <input
                  type="text"
                  required
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  className={inputClass}
                />
              </div>
            </div>
          )}

          <div>
            <label className={labelClass}>Adresse e-mail</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>Mot de passe</label>
            <input
              type="password"
              required
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={inputClass}
            />
          </div>

          {mode === "login" && (
            <p className="text-right">
              <Link
                href="/mot-de-passe-oublie"
                className="text-xs text-brand-mahogany underline underline-offset-4 hover:decoration-brand-gold"
              >
                Mot de passe oublié ?
              </Link>
            </p>
          )}

          {error && (
            <p className="rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-full bg-brand-mahogany px-6 py-3 text-xs font-semibold tracking-widest text-white uppercase transition hover:bg-brand-mahogany-dark disabled:opacity-50"
          >
            {submitting
              ? "Veuillez patienter..."
              : mode === "login"
                ? "Se connecter"
                : "Créer mon compte"}
          </button>

          <p className="text-center text-[13px] leading-relaxed text-brand-taupe">
            {mode === "login"
              ? "Pas encore de compte ? Créez-le pour suivre vos commandes."
              : "Déjà client ? Connectez-vous pour retrouver vos commandes."}
          </p>
        </form>
      </div>

      <div className="mt-6 text-center">
        <Link
          href="/suivi-commande"
          className="text-xs font-medium text-brand-mahogany underline decoration-brand-gold/50 underline-offset-4 hover:decoration-brand-gold"
        >
          Suivre une commande sans compte
        </Link>
      </div>
    </div>
  )
}

/* --------------------------------------------------------------------------
   Profil, carnet d'adresses
   -------------------------------------------------------------------------- */
function ProfileView({ customer }: { customer: HttpTypes.StoreCustomer }) {
  const { logout, updateCustomer, createAddress, updateAddress, deleteAddress } =
    useAuth()
  const { toast } = useToast()

  const [firstName, setFirstName] = useState(customer.first_name || "")
  const [lastName, setLastName] = useState(customer.last_name || "")
  const [phone, setPhone] = useState(customer.phone || "")
  const [savingProfile, setSavingProfile] = useState(false)

  const [showAddressForm, setShowAddressForm] = useState(false)
  const [addressForm, setAddressForm] = useState<AddressFormState>(EMPTY_ADDRESS)
  const [savingAddress, setSavingAddress] = useState(false)

  const addresses = customer.addresses || []

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault()
    setSavingProfile(true)
    const result = await updateCustomer({
      first_name: firstName,
      last_name: lastName,
      phone,
    })
    setSavingProfile(false)
    if (result.ok) {
      toast("Profil mis à jour")
    } else {
      toast(result.error || "Erreur lors de la mise à jour", "error")
    }
  }

  const openAddAddress = () => {
    setAddressForm(EMPTY_ADDRESS)
    setShowAddressForm(true)
  }

  const openEditAddress = (addr: HttpTypes.StoreCustomerAddress) => {
    setAddressForm({
      id: addr.id,
      address_name: addr.address_name || "",
      first_name: addr.first_name || "",
      last_name: addr.last_name || "",
      address_1: addr.address_1 || "",
      address_2: addr.address_2 || "",
      city: addr.city || "",
      postal_code: addr.postal_code || "",
      country_code: addr.country_code || "fr",
      phone: addr.phone || "",
    })
    setShowAddressForm(true)
  }

  const handleSaveAddress = async (e: React.FormEvent) => {
    e.preventDefault()
    setSavingAddress(true)
    const payload: HttpTypes.StoreCreateCustomerAddress = {
      address_name: addressForm.address_name,
      first_name: addressForm.first_name,
      last_name: addressForm.last_name,
      address_1: addressForm.address_1,
      address_2: addressForm.address_2,
      city: addressForm.city,
      postal_code: addressForm.postal_code,
      country_code: addressForm.country_code.toLowerCase(),
      phone: addressForm.phone,
    }

    const result = addressForm.id
      ? await updateAddress(addressForm.id, payload)
      : await createAddress(payload)

    setSavingAddress(false)
    if (result.ok) {
      toast(addressForm.id ? "Adresse mise à jour" : "Adresse ajoutée")
      setShowAddressForm(false)
    } else {
      toast(result.error || "Erreur lors de l'enregistrement", "error")
    }
  }

  const handleDeleteAddress = async (addressId: string) => {
    const result = await deleteAddress(addressId)
    if (result.ok) {
      toast("Adresse supprimée")
    } else {
      toast(result.error || "Erreur lors de la suppression", "error")
    }
  }

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
      {/* Colonne latérale */}
      <aside className="lg:col-span-1">
        <div className="rounded-2xl border border-brand-gold/30 bg-brand-cream p-6">
          <div className="flex items-center gap-3">
            <span className="flex h-12 w-12 items-center justify-center rounded-full border border-brand-gold/40 bg-white text-brand-mahogany">
              <User className="h-5 w-5" />
            </span>
            <div>
              <p className="font-serif text-lg font-semibold text-brand-mahogany">
                {customer.first_name} {customer.last_name}
              </p>
              <p className="text-xs text-brand-taupe">{customer.email}</p>
            </div>
          </div>

          <nav className="mt-6 space-y-1 border-t border-brand-gold/25 pt-5">
            <Link
              href="/account"
              className="flex items-center gap-2.5 rounded-lg bg-white px-3 py-2.5 text-sm font-medium text-brand-mahogany"
            >
              <User className="h-4 w-4 text-brand-gold" />
              Mon profil
            </Link>
            <Link
              href="/account/orders"
              className="flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm text-brand-ink transition hover:bg-white hover:text-brand-mahogany"
            >
              <Package className="h-4 w-4 text-brand-gold" />
              Mes commandes
            </Link>
          </nav>

          <button
            type="button"
            onClick={async () => {
              await logout()
              toast("Vous êtes déconnecté", "info")
            }}
            className="mt-5 flex items-center gap-2 text-xs font-medium text-brand-taupe transition hover:text-brand-mahogany"
          >
            <LogOut className="h-4 w-4" />
            Se déconnecter
          </button>
        </div>
      </aside>

      {/* Colonne principale */}
      <div className="space-y-8 lg:col-span-2">
        {/* Profil */}
        <section className="rounded-2xl border border-brand-gold/30 bg-white p-6">
          <h2 className="font-serif text-xl font-semibold text-brand-mahogany">
            Informations personnelles
          </h2>
          <form onSubmit={handleSaveProfile} className="mt-5 space-y-4">
            <div>
              <label className={labelClass}>Adresse e-mail</label>
              <input
                type="email"
                value={customer.email || ""}
                disabled
                className="w-full cursor-not-allowed rounded-lg border border-brand-gold/20 bg-brand-cream px-3.5 py-2.5 text-sm text-brand-taupe"
              />
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className={labelClass}>Prénom</label>
                <input
                  type="text"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Nom</label>
                <input
                  type="text"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  className={inputClass}
                />
              </div>
            </div>
            <div>
              <label className={labelClass}>Téléphone</label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className={inputClass}
              />
            </div>
            <button
              type="submit"
              disabled={savingProfile}
              className="rounded-full bg-brand-mahogany px-6 py-3 text-xs font-semibold tracking-widest text-white uppercase transition hover:bg-brand-mahogany-dark disabled:opacity-50"
            >
              {savingProfile ? "Enregistrement..." : "Enregistrer"}
            </button>
          </form>
        </section>

        {/* Carnet d'adresses */}
        <section className="rounded-2xl border border-brand-gold/30 bg-white p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-xl font-semibold text-brand-mahogany">
              Carnet d&apos;adresses
            </h2>
            <button
              type="button"
              onClick={openAddAddress}
              className="inline-flex items-center gap-1.5 rounded-full border border-brand-gold/50 bg-brand-cream px-4 py-2 text-xs font-medium text-brand-mahogany transition hover:border-brand-mahogany"
            >
              <Plus className="h-3.5 w-3.5" />
              Ajouter
            </button>
          </div>

          {addresses.length === 0 && !showAddressForm ? (
            <div className="mt-5 flex flex-col items-center rounded-xl border border-dashed border-brand-gold/30 bg-brand-cream py-10 text-center">
              <MapPin className="h-7 w-7 text-brand-gold/50" />
              <p className="mt-3 text-sm text-brand-taupe">
                Aucune adresse enregistrée pour le moment.
              </p>
            </div>
          ) : (
            <ul className="mt-5 space-y-3">
              {addresses.map((addr) => (
                <li
                  key={addr.id}
                  className="flex items-start justify-between gap-4 rounded-xl border border-brand-gold/25 bg-brand-cream p-4"
                >
                  <div className="flex items-start gap-3">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-brand-gold" />
                    <div>
                      <p className="text-sm font-semibold text-brand-ink">
                        {addr.address_name ||
                          `${addr.first_name} ${addr.last_name}`}
                      </p>
                      <p className="mt-0.5 text-xs text-brand-taupe">
                        {addr.address_1}
                        {addr.address_2 ? `, ${addr.address_2}` : ""}
                        <br />
                        {addr.postal_code} {addr.city} ·{" "}
                        {addr.country_code?.toUpperCase()}
                      </p>
                    </div>
                  </div>
                  <div className="flex shrink-0 gap-1.5">
                    <button
                      type="button"
                      onClick={() => openEditAddress(addr)}
                      aria-label="Modifier l'adresse"
                      className="rounded-full p-1.5 text-brand-taupe transition hover:text-brand-mahogany"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteAddress(addr.id)}
                      aria-label="Supprimer l'adresse"
                      className="rounded-full p-1.5 text-brand-taupe transition hover:text-red-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}

          {showAddressForm && (
            <form
              onSubmit={handleSaveAddress}
              className="mt-5 space-y-4 rounded-xl border border-brand-gold/40 bg-brand-cream p-5"
            >
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className={labelClass}>Nom de l&apos;adresse</label>
                  <input
                    type="text"
                    placeholder="Domicile, Bureau..."
                    value={addressForm.address_name}
                    onChange={(e) =>
                      setAddressForm({ ...addressForm, address_name: e.target.value })
                    }
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Prénom</label>
                  <input
                    type="text"
                    value={addressForm.first_name}
                    onChange={(e) =>
                      setAddressForm({ ...addressForm, first_name: e.target.value })
                    }
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Nom</label>
                  <input
                    type="text"
                    value={addressForm.last_name}
                    onChange={(e) =>
                      setAddressForm({ ...addressForm, last_name: e.target.value })
                    }
                    className={inputClass}
                  />
                </div>
              </div>
              <div>
                <label className={labelClass}>Adresse</label>
                <input
                  type="text"
                  required
                  value={addressForm.address_1}
                  onChange={(e) =>
                    setAddressForm({ ...addressForm, address_1: e.target.value })
                  }
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Complément d&apos;adresse</label>
                <input
                  type="text"
                  value={addressForm.address_2}
                  onChange={(e) =>
                    setAddressForm({ ...addressForm, address_2: e.target.value })
                  }
                  className={inputClass}
                />
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className={labelClass}>Code postal</label>
                  <input
                    type="text"
                    required
                    value={addressForm.postal_code}
                    onChange={(e) =>
                      setAddressForm({ ...addressForm, postal_code: e.target.value })
                    }
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Ville</label>
                  <input
                    type="text"
                    required
                    value={addressForm.city}
                    onChange={(e) =>
                      setAddressForm({ ...addressForm, city: e.target.value })
                    }
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Téléphone</label>
                  <input
                    type="tel"
                    value={addressForm.phone}
                    onChange={(e) =>
                      setAddressForm({ ...addressForm, phone: e.target.value })
                    }
                    className={inputClass}
                  />
                </div>
              </div>
              <div className="flex items-center gap-3">
                <button
                  type="submit"
                  disabled={savingAddress}
                  className="rounded-full bg-brand-mahogany px-6 py-3 text-xs font-semibold tracking-widest text-white uppercase transition hover:bg-brand-mahogany-dark disabled:opacity-50"
                >
                  {savingAddress ? "Enregistrement..." : "Enregistrer l'adresse"}
                </button>
                <button
                  type="button"
                  onClick={() => setShowAddressForm(false)}
                  className="text-xs font-medium text-brand-taupe hover:text-brand-mahogany"
                >
                  Annuler
                </button>
              </div>
            </form>
          )}
        </section>
      </div>
    </div>
  )
}
