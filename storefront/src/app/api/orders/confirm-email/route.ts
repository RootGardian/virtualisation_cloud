import { NextResponse } from "next/server"
import { sdk } from "@/lib/medusa"
import { formatPrice } from "@/lib/format"
import { sendBrevoEmail } from "@/lib/brevo"

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
}

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}))
    const orderId = String(body?.order_id || "").trim()
    if (!orderId) {
      return NextResponse.json({ error: "missing_order_id" }, { status: 400 })
    }

    const brevoApiKey = process.env.BREVO_API_KEY
    if (!brevoApiKey) {
      return NextResponse.json({ error: "not_configured" }, { status: 503 })
    }

    const { order } = await sdk.store.order.retrieve(orderId, {
      fields: "*items,*shipping_address",
    })

    const customerEmail = order.email
    if (!customerEmail) {
      return NextResponse.json({ error: "no_email" }, { status: 400 })
    }

    const currencyCode = order.currency_code || "eur"
    const displayId = order.display_id ?? order.id
    const address = order.shipping_address

    const itemsHtml = (order.items || [])
      .map(
        (item) => `
          <tr>
            <td style="padding: 8px 0; color: #241714;">
              ${escapeHtml(item.title || "Article")}
              <span style="color: #7E6852;"> × ${item.quantity}</span>
            </td>
            <td align="right" style="padding: 8px 0; color: #653226; font-weight: 600;">
              ${formatPrice(item.total ?? item.unit_price, currencyCode)}
            </td>
          </tr>`
      )
      .join("")

    const addressHtml = address
      ? `
        <p style="margin: 4px 0;">${escapeHtml(address.first_name || "")} ${escapeHtml(address.last_name || "")}</p>
        <p style="margin: 4px 0;">${escapeHtml(address.address_1 || "")}${address.address_2 ? `, ${escapeHtml(address.address_2)}` : ""}</p>
        <p style="margin: 4px 0;">${escapeHtml(address.postal_code || "")} ${escapeHtml(address.city || "")}</p>
        <p style="margin: 4px 0;">${escapeHtml((address.country_code || "").toUpperCase())}</p>`
      : `<p style="margin: 4px 0;">—</p>`

    const htmlContent = `
      <div style="font-family: 'Georgia', 'Times New Roman', serif; color: #241714; max-width: 600px; margin: 0 auto; background: #FAF7F2; border: 1px solid #B38B59;">
        <div style="background: #653226; padding: 28px 24px; text-align: center;">
          <p style="margin: 0; color: #D9BC8C; font-size: 22px; letter-spacing: 0.2em;">SHAKÛR</p>
          <p style="margin: 4px 0 0; color: #B38B59; font-size: 10px; letter-spacing: 0.35em; text-transform: uppercase;">Épicerie fine</p>
        </div>

        <div style="padding: 28px 24px;">
          <h1 style="margin: 0 0 6px; color: #653226; font-size: 20px; font-weight: normal;">Merci pour votre commande</h1>
          <p style="margin: 0; color: #7E6852; font-size: 14px;">
            Commande <strong style="color: #241714;">#${displayId}</strong> — confirmée et en cours de préparation.
          </p>

          <table style="width: 100%; border-collapse: collapse; margin: 24px 0; border-top: 1px solid #B38B59; border-bottom: 1px solid #B38B59;">
            <tbody>${itemsHtml}</tbody>
          </table>

          <div style="border-top: 1px solid #B38B59; padding-top: 12px; font-size: 14px;">
            <p style="margin: 4px 0; display: flex; justify-content: space-between;">
              <span style="color: #7E6852;">Sous-total</span>
              <span>${formatPrice(order.item_subtotal ?? order.subtotal, currencyCode)}</span>
            </p>
            <p style="margin: 4px 0; display: flex; justify-content: space-between;">
              <span style="color: #7E6852;">Livraison</span>
              <span>${formatPrice(order.shipping_total ?? 0, currencyCode)}</span>
            </p>
            <p style="margin: 4px 0; display: flex; justify-content: space-between;">
              <span style="color: #7E6852;">Taxes</span>
              <span>${formatPrice(order.tax_total ?? 0, currencyCode)}</span>
            </p>
            <p style="margin: 12px 0 0; padding-top: 8px; border-top: 1px solid #B38B59; display: flex; justify-content: space-between; font-size: 16px;">
              <span>Total</span>
              <strong style="color: #653226;">${formatPrice(order.total, currencyCode)}</strong>
            </p>
          </div>

          <div style="margin-top: 24px; background: #F3ECE1; padding: 16px; font-size: 13px;">
            <p style="margin: 0 0 6px; color: #653226; font-weight: 600;">Livraison</p>
            ${addressHtml}
          </div>
        </div>

        <div style="background: #FAF7F2; border-top: 1px solid #B38B59; padding: 18px 24px; text-align: center; color: #7E6852; font-size: 12px;">
          Merci de votre confiance — la maison Shakûr prépare votre commande avec soin.
        </div>
      </div>
    `

    const result = await sendBrevoEmail({
      to: customerEmail,
      subject: `Votre commande #${displayId} est confirmée`,
      html: htmlContent,
    })

    if (!result.ok) {
      console.error("[confirm-email] Échec envoi:", result.error)
      return NextResponse.json(
        { error: `Erreur Brevo : ${result.error}` },
        { status: 502 }
      )
    }

    return NextResponse.json({ ok: true })
  } catch (err) {
    console.error("[confirm-email] Erreur serveur:", err)
    return NextResponse.json({ error: "server_error" }, { status: 500 })
  }
}
