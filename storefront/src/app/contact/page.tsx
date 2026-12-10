"use client"

import { useState } from "react"
import { Mail, MapPin, Clock, Send, CheckCircle2 } from "lucide-react"
import { OrnamentDivider } from "@/components/OrnamentDivider"

export default function ContactPage() {
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [subject, setSubject] = useState("Question sur un produit")
  const [orderNumber, setOrderNumber] = useState("")
  const [message, setMessage] = useState("")
  const [submitting, setSubmitting] = useState(false)
  const [sent, setSent] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitting(true)
    setError(null)

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, subject, orderNumber, message }),
      })
      const data = (await res.json()) as { error?: string }

      if (!res.ok) {
        throw new Error(data.error || "Erreur lors de l'envoi du message.")
      }

      setSent(true)
      setName("")
      setEmail("")
      setOrderNumber("")
      setMessage("")
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Impossible d'envoyer le message."
      )
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="mb-12 text-center">
        <span className="text-[13px] font-semibold tracking-[0.25em] text-brand-gold uppercase">
          À votre écoute
        </span>
        <h1 className="mt-2 font-serif text-4xl font-semibold text-brand-mahogany sm:text-5xl">
          Contacter la Maison
        </h1>
        <OrnamentDivider className="mt-4" />
        <p className="mx-auto mt-4 max-w-xl text-sm text-brand-taupe">
          Une question sur l&apos;origine d&apos;une épice, un coffret sur
          mesure ou le suivi de votre commande ? Écrivez-nous.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
        {/* Informations */}
        <div className="space-y-6 rounded-2xl border border-brand-gold/30 bg-brand-cream p-8 lg:col-span-5">
          <h2 className="font-serif text-2xl font-semibold text-brand-mahogany">
            SHAKÛR ÉPICERIE
          </h2>

          <div className="space-y-5 text-sm text-brand-ink">
            <div className="flex items-start gap-3">
              <Mail className="mt-0.5 h-4 w-4 shrink-0 text-brand-gold" />
              <div>
                <p className="font-semibold">Service Client</p>
                <p className="text-brand-taupe">bonjour@shakur-epicerie.fr</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Clock className="mt-0.5 h-4 w-4 shrink-0 text-brand-gold" />
              <div>
                <p className="font-semibold">Horaires de réponse</p>
                <p className="text-brand-taupe">
                  Du lundi au vendredi, de 9h30 à 18h00
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-brand-gold" />
              <div>
                <p className="font-semibold">Atelier &amp; Expéditions</p>
                <p className="text-brand-taupe">France métropolitaine</p>
              </div>
            </div>
          </div>
        </div>

        {/* Formulaire */}
        <div className="rounded-2xl border border-brand-gold/30 bg-white p-8 lg:col-span-7">
          {sent ? (
            <div className="flex flex-col items-center py-10 text-center">
              <CheckCircle2 className="h-12 w-12 text-brand-gold" />
              <h3 className="mt-4 font-serif text-2xl font-semibold text-brand-mahogany">
                Message envoyé avec succès
              </h3>
              <p className="mt-2 max-w-md text-sm text-brand-taupe">
                Merci pour votre message. Notre équipe vous répondra dans les
                plus brefs délais.
              </p>
              <button
                type="button"
                onClick={() => setSent(false)}
                className="mt-6 rounded-full border border-brand-mahogany px-6 py-2.5 text-xs font-semibold tracking-widest text-brand-mahogany uppercase hover:bg-brand-mahogany hover:text-white"
              >
                Envoyer un autre message
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div className="rounded-xl border border-red-200 bg-red-50 p-3.5 text-xs text-red-700">
                  {error}
                </div>
              )}

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium text-brand-ink">
                    Nom complet
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Camille Martin"
                    className="w-full rounded-lg border border-brand-gold/40 bg-brand-cream/40 px-3.5 py-2.5 text-sm focus:border-brand-mahogany focus:outline-none"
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
                    placeholder="camille@exemple.fr"
                    className="w-full rounded-lg border border-brand-gold/40 bg-brand-cream/40 px-3.5 py-2.5 text-sm focus:border-brand-mahogany focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium text-brand-ink">
                    Objet
                  </label>
                  <select
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    className="w-full rounded-lg border border-brand-gold/40 bg-brand-cream/40 px-3.5 py-2.5 text-sm focus:border-brand-mahogany focus:outline-none"
                  >
                    <option value="Question sur un produit">
                      Question sur un produit
                    </option>
                    <option value="Suivi de commande">Suivi de commande</option>
                    <option value="Coffret entreprise / Événement">
                      Coffret entreprise / Événement
                    </option>
                    <option value="Autre demande">Autre demande</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-brand-ink">
                    N° de commande (optionnel)
                  </label>
                  <input
                    type="text"
                    value={orderNumber}
                    onChange={(e) => setOrderNumber(e.target.value)}
                    placeholder="#1042"
                    className="w-full rounded-lg border border-brand-gold/40 bg-brand-cream/40 px-3.5 py-2.5 text-sm focus:border-brand-mahogany focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-brand-ink">
                  Votre message
                </label>
                <textarea
                  required
                  rows={5}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Comment pouvons-nous vous accompagner ?"
                  className="w-full rounded-lg border border-brand-gold/40 bg-brand-cream/40 px-3.5 py-2.5 text-sm focus:border-brand-mahogany focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-brand-mahogany px-6 py-3.5 text-xs font-semibold tracking-widest text-white uppercase transition hover:bg-brand-mahogany-dark disabled:opacity-50"
              >
                <Send className="h-3.5 w-3.5" />
                {submitting ? "Envoi en cours..." : "Envoyer mon message"}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  )
}

