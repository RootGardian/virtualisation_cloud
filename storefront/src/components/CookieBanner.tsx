"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { Cookie, SlidersHorizontal, X } from "lucide-react"

const CONSENT_STORAGE_KEY = "shakur_cookie_consent"

interface CookiePreferences {
  essential: true
  analytics: boolean
  preferences: boolean
  updatedAt: string
}

export function CookieBanner() {
  const [visible, setVisible] = useState(false)
  const [customizeOpen, setCustomizeOpen] = useState(false)
  const [analytics, setAnalytics] = useState(false)
  const [preferences, setPreferences] = useState(false)

  useEffect(() => {
    try {
      const saved = localStorage.getItem(CONSENT_STORAGE_KEY)
      if (!saved) {
        setVisible(true)
      }
    } catch {
      // Ignore
    }
  }, [])

  const saveConsent = (opts: { analytics: boolean; preferences: boolean }) => {
    const payload: CookiePreferences = {
      essential: true,
      analytics: opts.analytics,
      preferences: opts.preferences,
      updatedAt: new Date().toISOString(),
    }
    try {
      localStorage.setItem(CONSENT_STORAGE_KEY, JSON.stringify(payload))
    } catch {
      // Ignore
    }
    setVisible(false)
  }

  if (!visible) return null

  return (
    <div
      role="dialog"
      aria-label="Gestion des cookies"
      className="no-print fixed inset-x-0 bottom-0 z-50 border-t border-brand-gold/40 bg-brand-cream/95 p-4 shadow-2xl backdrop-blur-md sm:p-6"
    >
      <div className="mx-auto max-w-6xl">
        {!customizeOpen ? (
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-start gap-3">
              <div className="mt-0.5 rounded-full border border-brand-gold/40 bg-white p-2 text-brand-gold">
                <Cookie className="h-4 w-4" />
              </div>
              <div className="text-xs leading-relaxed text-brand-ink/85">
                <p className="font-serif text-base font-semibold text-brand-mahogany">
                  Votre vie privée chez SHAKÛR ÉPICERIE
                </p>
                <p className="mt-1 max-w-2xl text-brand-taupe">
                  Nous utilisons des cookies strictement nécessaires au
                  fonctionnement du panier et du paiement sécurisé. Avec votre
                  accord, nous pouvons également mesurer l&apos;audience et
                  mémoriser vos préférences.{" "}
                  <Link
                    href="/politique-confidentialite"
                    className="underline text-brand-mahogany hover:text-brand-mahogany-dark"
                  >
                    En savoir plus
                  </Link>
                  .
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() =>
                  saveConsent({ analytics: false, preferences: false })
                }
                className="rounded-full border border-brand-gold/50 bg-white px-4 py-2 text-xs font-medium text-brand-ink transition hover:border-brand-mahogany"
              >
                Continuer sans accepter
              </button>
              <button
                type="button"
                onClick={() => setCustomizeOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-full border border-brand-gold/50 bg-white px-4 py-2 text-xs font-medium text-brand-mahogany transition hover:border-brand-mahogany"
              >
                <SlidersHorizontal className="h-3.5 w-3.5" />
                Personnaliser
              </button>
              <button
                type="button"
                onClick={() =>
                  saveConsent({ analytics: true, preferences: true })
                }
                className="rounded-full bg-brand-mahogany px-5 py-2 text-xs font-semibold tracking-wider text-white uppercase transition hover:bg-brand-mahogany-dark"
              >
                Tout accepter
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-serif text-lg font-semibold text-brand-mahogany">
                Personnaliser mes préférences cookies
              </h3>
              <button
                type="button"
                onClick={() => setCustomizeOpen(false)}
                aria-label="Fermer les préférences"
                className="rounded-full border border-brand-gold/30 p-1.5 text-brand-taupe hover:text-brand-mahogany"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
              <div className="rounded-xl border border-brand-gold/30 bg-white p-3.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-brand-ink">
                    Cookies essentiels
                  </span>
                  <span className="text-[11px] font-medium text-brand-gold uppercase">
                    Toujours actif
                  </span>
                </div>
                <p className="mt-1 text-[11px] text-brand-taupe">
                  Indispensables au panier, à la session et au paiement Stripe.
                </p>
              </div>

              <label className="flex cursor-pointer flex-col justify-between rounded-xl border border-brand-gold/30 bg-white p-3.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-brand-ink">
                    Mesure d&apos;audience
                  </span>
                  <input
                    type="checkbox"
                    checked={analytics}
                    onChange={(e) => setAnalytics(e.target.checked)}
                    className="accent-brand-mahogany"
                  />
                </div>
                <p className="mt-1 text-[11px] text-brand-taupe">
                  Nous aide à améliorer la navigation et les fiches produits.
                </p>
              </label>

              <label className="flex cursor-pointer flex-col justify-between rounded-xl border border-brand-gold/30 bg-white p-3.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-brand-ink">
                    Préférences &amp; confort
                  </span>
                  <input
                    type="checkbox"
                    checked={preferences}
                    onChange={(e) => setPreferences(e.target.checked)}
                    className="accent-brand-mahogany"
                  />
                </div>
                <p className="mt-1 text-[11px] text-brand-taupe">
                  Mémorise votre région, devise et sélections récentes.
                </p>
              </label>
            </div>

            <div className="flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() =>
                  saveConsent({ analytics: false, preferences: false })
                }
                className="rounded-full border border-brand-gold/50 bg-white px-4 py-2 text-xs font-medium text-brand-ink hover:border-brand-mahogany"
              >
                Tout refuser
              </button>
              <button
                type="button"
                onClick={() => saveConsent({ analytics, preferences })}
                className="rounded-full bg-brand-mahogany px-5 py-2 text-xs font-semibold tracking-wider text-white uppercase hover:bg-brand-mahogany-dark"
              >
                Enregistrer mes choix
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

