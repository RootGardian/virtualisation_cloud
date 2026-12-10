"use client"

import { Printer } from "lucide-react"

export function PrintButton() {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="inline-flex items-center gap-2 rounded-full border border-brand-gold/50 bg-white px-5 py-2.5 text-xs font-semibold tracking-widest text-brand-mahogany uppercase transition hover:bg-brand-cream"
    >
      <Printer className="h-4 w-4" />
      Imprimer / Télécharger le reçu
    </button>
  )
}
