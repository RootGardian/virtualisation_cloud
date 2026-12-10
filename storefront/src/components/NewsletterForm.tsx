"use client"

import { useState } from "react"
import { Mail, Check } from "lucide-react"

export function NewsletterForm() {
  const [email, setEmail] = useState("")
  const [submitted, setSubmitted] = useState(false)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (email.trim()) {
      setSubmitted(true)
    }
  }

  if (submitted) {
    return (
      <div className="flex items-center justify-center gap-2 rounded-full border border-brand-gold/50 bg-brand-cream/10 px-6 py-4 text-sm text-brand-champagne">
        <Check className="h-4 w-4 text-brand-gold-light" />
        Merci — bienvenue dans le Cercle Shakûr.
      </div>
    )
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="flex w-full max-w-md flex-col gap-3 sm:flex-row"
    >
      <label className="sr-only" htmlFor="newsletter-email">
        Adresse e-mail
      </label>
      <div className="relative flex-1">
        <Mail className="absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-brand-gold" />
        <input
          id="newsletter-email"
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Votre adresse e-mail"
          className="w-full rounded-full border border-brand-gold/40 bg-white/95 py-3.5 pr-4 pl-11 text-sm text-brand-ink placeholder:text-brand-taupe/70 focus:border-brand-gold-light focus:outline-none"
        />
      </div>
      <button
        type="submit"
        className="rounded-full border border-brand-gold-light bg-brand-gold-light px-7 py-3.5 text-xs font-semibold tracking-[0.18em] text-brand-mahogany-dark uppercase transition hover:bg-brand-champagne"
      >
        Rejoindre
      </button>
    </form>
  )
}
