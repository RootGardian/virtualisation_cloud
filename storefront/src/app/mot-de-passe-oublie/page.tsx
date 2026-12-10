"use client"

import { useState } from "react"
import Link from "next/link"
import { ChevronRight, Mail, CheckCircle2 } from "lucide-react"
import { sdk } from "@/lib/medusa"
import { OrnamentDivider } from "@/components/OrnamentDivider"

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("")
  const [submitting, setSubmitting] = useState(false)
  const [sent, setSent] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitting(true)
    setError(null)
    try {
      await sdk.auth.resetPassword("customer", "emailpass", {
        identifier: email,
      })
      setSent(true)
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Une erreur est survenue."
      )
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="mx-auto max-w-md px-4 py-14 sm:px-6">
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
        <span className="font-medium text-brand-ink">Mot de passe oublié</span>
      </nav>

      <div className="mb-8 text-center">
        <span className="eyebrow">Espace Client</span>
        <h1 className="mt-3 font-serif text-4xl font-semibold text-brand-mahogany">
          Mot de passe oublié
        </h1>
        <OrnamentDivider className="mt-5" />
      </div>

      {sent ? (
        <div className="rounded-2xl border border-brand-gold/40 bg-brand-cream p-8 text-center">
          <CheckCircle2 className="mx-auto h-10 w-10 text-brand-gold" />
          <p className="mt-4 font-serif text-xl font-semibold text-brand-mahogany">
            E-mail envoyé
          </p>
          <p className="mt-2 text-sm text-brand-taupe">
            Si un compte existe pour{" "}
            <span className="font-medium text-brand-ink">{email}</span>, vous
            recevrez un lien de réinitialisation.
          </p>
        </div>
      ) : (
        <form
          onSubmit={handleSubmit}
          className="space-y-4 rounded-2xl border border-brand-gold/30 bg-white p-6"
        >
          <p className="text-sm text-brand-taupe">
            Saisissez l&apos;adresse e-mail de votre compte. Nous vous enverrons
            un lien pour définir un nouveau mot de passe.
          </p>
          <div>
            <label className="mb-1 block text-xs font-medium text-brand-ink">
              Adresse e-mail
            </label>
            <div className="relative">
              <Mail className="absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-brand-gold" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="client@exemple.fr"
                className="w-full rounded-lg border border-brand-gold/40 bg-white py-2.5 pr-4 pl-10 text-sm text-brand-ink placeholder:text-brand-taupe/60 focus:border-brand-mahogany focus:outline-none"
              />
            </div>
          </div>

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
            {submitting ? "Envoi..." : "Recevoir le lien"}
          </button>

          <p className="text-center text-xs text-brand-taupe">
            <Link
              href="/account"
              className="text-brand-mahogany underline underline-offset-4 hover:decoration-brand-gold"
            >
              Retour à la connexion
            </Link>
          </p>
        </form>
      )}
    </div>
  )
}
