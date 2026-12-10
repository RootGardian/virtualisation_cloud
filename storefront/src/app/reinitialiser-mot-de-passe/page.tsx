"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { ChevronRight, KeyRound, CheckCircle2 } from "lucide-react"
import { sdk } from "@/lib/medusa"
import { OrnamentDivider } from "@/components/OrnamentDivider"

export default function ResetPasswordPage() {
  const [token, setToken] = useState("")
  const [password, setPassword] = useState("")
  const [confirm, setConfirm] = useState("")
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [done, setDone] = useState(false)

  useEffect(() => {
    const t = new URLSearchParams(window.location.search).get("token")
    if (t) setToken(t)
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (password.length < 8) {
      setError("Le mot de passe doit contenir au moins 8 caractères.")
      return
    }
    if (password !== confirm) {
      setError("Les mots de passe ne correspondent pas.")
      return
    }

    setSubmitting(true)
    setError(null)
    try {
      await sdk.auth.updateProvider("customer", "emailpass", { password }, token)
      setDone(true)
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Impossible de réinitialiser le mot de passe."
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
        <span className="font-medium text-brand-ink">
          Réinitialiser le mot de passe
        </span>
      </nav>

      <div className="mb-8 text-center">
        <span className="eyebrow">Espace Client</span>
        <h1 className="mt-3 font-serif text-4xl font-semibold text-brand-mahogany">
          Nouveau mot de passe
        </h1>
        <OrnamentDivider className="mt-5" />
      </div>

      {done ? (
        <div className="rounded-2xl border border-brand-gold/40 bg-brand-cream p-8 text-center">
          <CheckCircle2 className="mx-auto h-10 w-10 text-brand-gold" />
          <p className="mt-4 font-serif text-xl font-semibold text-brand-mahogany">
            Mot de passe mis à jour
          </p>
          <p className="mt-2 text-sm text-brand-taupe">
            Vous pouvez maintenant vous connecter avec votre nouveau mot de
            passe.
          </p>
          <Link
            href="/account"
            className="mt-6 inline-block rounded-full bg-brand-mahogany px-7 py-3 text-xs font-semibold tracking-widest text-white uppercase transition hover:bg-brand-mahogany-dark"
          >
            Me connecter
          </Link>
        </div>
      ) : !token ? (
        <div className="rounded-2xl border border-brand-gold/40 bg-brand-cream p-8 text-center">
          <KeyRound className="mx-auto h-9 w-9 text-brand-gold/60" />
          <p className="mt-4 font-serif text-xl font-semibold text-brand-mahogany">
            Lien invalide ou expiré
          </p>
          <p className="mt-2 text-sm text-brand-taupe">
            Ce lien de réinitialisation n&apos;est pas valide. Veuillez
            redemander un nouveau lien.
          </p>
          <Link
            href="/mot-de-passe-oublie"
            className="mt-6 inline-block rounded-full bg-brand-mahogany px-7 py-3 text-xs font-semibold tracking-widest text-white uppercase transition hover:bg-brand-mahogany-dark"
          >
            Redemander un lien
          </Link>
        </div>
      ) : (
        <form
          onSubmit={handleSubmit}
          className="space-y-4 rounded-2xl border border-brand-gold/30 bg-white p-6"
        >
          <div>
            <label className="mb-1 block text-xs font-medium text-brand-ink">
              Nouveau mot de passe (8 caractères minimum)
            </label>
            <input
              type="password"
              required
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="new-password"
              className="w-full rounded-lg border border-brand-gold/40 bg-white px-3.5 py-2.5 text-sm text-brand-ink focus:border-brand-mahogany focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-brand-ink">
              Confirmer le mot de passe
            </label>
            <input
              type="password"
              required
              minLength={8}
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              autoComplete="new-password"
              className="w-full rounded-lg border border-brand-gold/40 bg-white px-3.5 py-2.5 text-sm text-brand-ink focus:border-brand-mahogany focus:outline-none"
            />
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
            {submitting ? "Mise à jour..." : "Définir mon mot de passe"}
          </button>
        </form>
      )}
    </div>
  )
}
