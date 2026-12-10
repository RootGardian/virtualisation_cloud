"use client"

import { FileDown } from "lucide-react"
import { jsPDF } from "jspdf"
import type { HttpTypes } from "@medusajs/types"
import { formatPrice } from "@/lib/format"

interface DownloadInvoiceButtonProps {
  order: HttpTypes.StoreOrder
  compact?: boolean
}

export function DownloadInvoiceButton({
  order,
  compact = false,
}: DownloadInvoiceButtonProps) {
  const handleDownload = () => {
    const doc = new jsPDF({ unit: "mm", format: "a4" })
    const currencyCode = order.currency_code || "eur"
    const displayId = order.display_id ?? order.id
    const dateStr = order.created_at
      ? new Date(order.created_at).toLocaleDateString("fr-FR", {
          day: "2-digit",
          month: "long",
          year: "numeric",
        })
      : new Date().toLocaleDateString("fr-FR")

    // En-tête Acajou
    doc.setFillColor(101, 50, 38)
    doc.rect(0, 0, 210, 36, "F")

    doc.setTextColor(217, 188, 140)
    doc.setFont("times", "bold")
    doc.setFontSize(22)
    doc.text("SHAKUR", 20, 18)

    doc.setFont("helvetica", "normal")
    doc.setFontSize(8)
    doc.setTextColor(179, 139, 89)
    doc.text("EPICERIE FINE", 20, 24)

    doc.setTextColor(250, 247, 242)
    doc.setFontSize(11)
    doc.text(`FACTURE / RECU #${displayId}`, 190, 18, { align: "right" })
    doc.setFontSize(9)
    doc.text(`Date : ${dateStr}`, 190, 25, { align: "right" })

    // Filet doré
    doc.setDrawColor(179, 139, 89)
    doc.setLineWidth(0.5)
    doc.line(20, 42, 190, 42)

    // Client & Adresse
    let y = 52
    doc.setTextColor(101, 50, 38)
    doc.setFont("helvetica", "bold")
    doc.setFontSize(10)
    doc.text("DESTINATAIRE", 20, y)
    doc.text("EMETTEUR", 120, y)

    y += 6
    doc.setFont("helvetica", "normal")
    doc.setTextColor(36, 23, 20)
    doc.setFontSize(9.5)

    const addr = order.shipping_address
    if (addr) {
      const fullName = `${addr.first_name || ""} ${addr.last_name || ""}`.trim()
      if (fullName) {
        doc.text(fullName, 20, y)
        y += 5
      }
      if (addr.address_1) {
        doc.text(addr.address_1, 20, y)
        y += 5
      }
      const cityLine = `${addr.postal_code || ""} ${addr.city || ""}`.trim()
      if (cityLine) {
        doc.text(cityLine, 20, y)
        y += 5
      }
      if (order.email) {
        doc.text(order.email, 20, y)
      }
    } else if (order.email) {
      doc.text(order.email, 20, y)
    }

    doc.text("SHAKUR EPICERIE", 120, 58)
    doc.text("Maison de haute epicerie fine", 120, 63)
    doc.text("bonjour@shakur-epicerie.fr", 120, 68)

    // Tableau des articles
    y = Math.max(y + 14, 86)
    doc.setFillColor(250, 247, 242)
    doc.rect(20, y, 170, 9, "F")
    doc.setDrawColor(179, 139, 89)
    doc.line(20, y, 190, y)
    doc.line(20, y + 9, 190, y + 9)

    doc.setFont("helvetica", "bold")
    doc.setFontSize(9)
    doc.setTextColor(101, 50, 38)
    doc.text("Article", 24, y + 6)
    doc.text("Qte", 135, y + 6, { align: "right" })
    doc.text("Montant", 186, y + 6, { align: "right" })

    y += 15
    doc.setFont("helvetica", "normal")
    doc.setTextColor(36, 23, 20)
    doc.setFontSize(9.5)

    for (const item of order.items || []) {
      const title = item.title || "Article"
      const qty = String(item.quantity || 1)
      const total = formatPrice(item.total ?? item.unit_price, currencyCode)

      doc.text(title.slice(0, 60), 24, y)
      doc.text(qty, 135, y, { align: "right" })
      doc.text(total, 186, y, { align: "right" })

      y += 7
      if (y > 250) {
        doc.addPage()
        y = 24
      }
    }

    // Totaux
    y += 4
    doc.setDrawColor(179, 139, 89)
    doc.line(110, y, 190, y)
    y += 7

    doc.setFontSize(9.5)
    doc.setTextColor(126, 104, 82)
    doc.text("Sous-total", 112, y)
    doc.setTextColor(36, 23, 20)
    doc.text(
      formatPrice(order.item_subtotal ?? order.subtotal, currencyCode),
      186,
      y,
      { align: "right" }
    )

    y += 6
    doc.setTextColor(126, 104, 82)
    doc.text("Livraison", 112, y)
    doc.setTextColor(36, 23, 20)
    doc.text(formatPrice(order.shipping_total ?? 0, currencyCode), 186, y, {
      align: "right",
    })

    y += 6
    doc.setTextColor(126, 104, 82)
    doc.text("Taxes", 112, y)
    doc.setTextColor(36, 23, 20)
    doc.text(formatPrice(order.tax_total ?? 0, currencyCode), 186, y, {
      align: "right",
    })

    y += 5
    doc.line(110, y, 190, y)
    y += 7

    doc.setFont("helvetica", "bold")
    doc.setFontSize(11)
    doc.setTextColor(101, 50, 38)
    doc.text("Total TTC", 112, y)
    doc.text(formatPrice(order.total, currencyCode), 186, y, {
      align: "right",
    })

    // Pied de page
    doc.setFont("helvetica", "normal")
    doc.setFontSize(8)
    doc.setTextColor(126, 104, 82)
    doc.text(
      "Merci pour votre confiance — SHAKUR EPICERIE",
      105,
      282,
      { align: "center" }
    )

    doc.save(`Facture-SHAKUR-${displayId}.pdf`)
  }

  return (
    <button
      type="button"
      onClick={handleDownload}
      className={
        compact
          ? "inline-flex items-center gap-1.5 rounded-full border border-brand-gold/50 bg-white px-3.5 py-1.5 text-[11px] font-medium tracking-wider text-brand-mahogany uppercase transition hover:border-brand-mahogany hover:bg-brand-cream"
          : "inline-flex items-center gap-2 rounded-full bg-brand-mahogany px-5 py-2 text-xs font-semibold tracking-wider text-white uppercase transition hover:bg-brand-mahogany-dark"
      }
    >
      <FileDown className="h-3.5 w-3.5" />
      {compact ? "Facture PDF" : "Télécharger la facture PDF"}
    </button>
  )
}

