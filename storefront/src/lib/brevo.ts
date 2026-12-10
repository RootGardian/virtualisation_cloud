/**
 * Envoi d'emails transactionnels via Brevo — SÉRIEURS uniquement.
 * Centralise les gabarits de la maison (bienvenue, confirmation de commande,
 * auto-réponse du formulaire de contact).
 */

import nodemailer from "nodemailer"

const MAHOGANY = "#653226"
const GOLD = "#B38B59"
const CHAMPAGNE = "#D9BC8C"
const CREAM = "#FAF7F2"
const PARCHEMIN = "#F3ECE1"
const INK = "#241714"
const TAUPE = "#7E6852"

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
}

interface SendEmailInput {
  to: string
  subject: string
  html: string
  replyTo?: { email: string; name?: string }
}

export async function sendBrevoEmail({
  to,
  subject,
  html,
  replyTo,
}: SendEmailInput): Promise<{ ok: boolean; error?: string }> {
  const apiKey = (
    process.env.BREVO_API_KEY ||
    process.env.BREVO_SMTP_KEY ||
    ""
  ).trim()
  if (!apiKey) {
    return { ok: false, error: "BREVO_API_KEY manquante" }
  }

  const senderEmail =
    process.env.BREVO_SENDER_EMAIL || "bonjour@shakur-epicerie.fr"
  const senderName = process.env.BREVO_SENDER_NAME || "SHAKÛR ÉPICERIE"

  // Si la clé commence par xsmtpsib-, c'est un mot de passe SMTP Brevo
  if (apiKey.startsWith("xsmtpsib-") || process.env.BREVO_SMTP_USER) {
    try {
      const transporter = nodemailer.createTransport({
        host: process.env.BREVO_SMTP_HOST || "smtp-relay.brevo.com",
        port: Number(process.env.BREVO_SMTP_PORT || 587),
        secure: false,
        auth: {
          user: process.env.BREVO_SMTP_USER || senderEmail,
          pass: apiKey,
        },
      })

      await transporter.sendMail({
        from: `"${senderName}" <${senderEmail}>`,
        to,
        replyTo: replyTo
          ? replyTo.name
            ? `"${replyTo.name}" <${replyTo.email}>`
            : replyTo.email
          : undefined,
        subject,
        html,
      })

      return { ok: true }
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Erreur SMTP Brevo"
      console.error("[Brevo SMTP]", msg)
      return { ok: false, error: msg }
    }
  }

  // Sinon, appel API REST v3 Brevo (clé xkeysib-...)
  try {
    const res = await fetch("https://api.brevo.com/v3/smtp/email", {
      method: "POST",
      headers: {
        "api-key": apiKey,
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        sender: { name: senderName, email: senderEmail },
        to: [{ email: to }],
        replyTo,
        subject,
        htmlContent: html,
      }),
    })

    if (!res.ok) {
      const errText = await res.text()
      console.error("[Brevo API]", errText)
      return { ok: false, error: errText }
    }
    return { ok: true }
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Erreur d'envoi"
    console.error("[Brevo API]", msg)
    return { ok: false, error: msg }
  }
}

function brandShell(inner: string): string {
  return `
    <div style="font-family: Georgia, 'Times New Roman', serif; color: ${INK}; max-width: 600px; margin: 0 auto; background: ${CREAM}; border: 1px solid ${GOLD};">
      <div style="background: ${MAHOGANY}; padding: 26px 24px; text-align: center;">
        <p style="margin: 0; color: ${CHAMPAGNE}; font-size: 22px; letter-spacing: 0.2em;">SHAKÛR</p>
        <p style="margin: 4px 0 0; color: ${GOLD}; font-size: 11px; letter-spacing: 0.35em; text-transform: uppercase;">Épicerie fine</p>
      </div>
      <div style="padding: 28px 24px;">${inner}</div>
      <div style="background: ${PARCHEMIN}; border-top: 1px solid ${GOLD}; padding: 18px 24px; text-align: center; color: ${TAUPE}; font-size: 13px;">
        Maison de haute épicerie fine — SHAKÛR ÉPICERIE
      </div>
    </div>
  `
}

export function welcomeEmailHtml(firstName: string): string {
  const name = firstName ? `, ${escapeHtml(firstName)}` : ""
  return brandShell(`
    <h1 style="margin: 0 0 12px; color: ${MAHOGANY}; font-size: 20px; font-weight: normal;">Bienvenue dans le Cercle Shakûr${name}</h1>
    <p style="margin: 0; color: ${TAUPE}; font-size: 15px; line-height: 1.6;">
      Votre compte est créé. Retrouvez vos commandes, gérez vos adresses et accédez en avant-première à nos récoltes limitées et à nos conseils de dégustation.
    </p>
  `)
}

export function contactAutoReplyHtml(name: string): string {
  const displayName = name ? `, ${escapeHtml(name)}` : ""
  return brandShell(`
    <h1 style="margin: 0 0 12px; color: ${MAHOGANY}; font-size: 20px; font-weight: normal;">Merci pour votre message${displayName}</h1>
    <p style="margin: 0; color: ${TAUPE}; font-size: 15px; line-height: 1.6;">
      Nous avons bien reçu votre demande et vous répondrons dans les plus brefs délais.
    </p>
  `)
}
