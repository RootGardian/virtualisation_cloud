import type { SubscriberArgs, SubscriberConfig } from "@medusajs/framework"
import { sendBrevoEmail, resetPasswordEmailHtml } from "../lib/brevo"

interface PasswordResetPayload {
  entity_id: string
  actor_type: string
  token: string
}

export default async function passwordResetHandler({
  event,
}: SubscriberArgs<PasswordResetPayload>) {
  const { entity_id, actor_type, token } = event.data

  if (actor_type !== "customer" || !entity_id || !token) {
    return
  }

  const storeUrl = process.env.STORE_URL || "http://localhost:3001"
  const resetUrl = `${storeUrl}/reinitialiser-mot-de-passe?token=${encodeURIComponent(token)}`

  try {
    await sendBrevoEmail({
      to: entity_id,
      subject: "Réinitialisez votre mot de passe — SHAKÛR ÉPICERIE",
      html: resetPasswordEmailHtml(resetUrl),
    })
  } catch {
    // L'échec de l'envoi ne doit pas faire échouer la génération du token.
  }
}

export const config: SubscriberConfig = {
  event: "auth.password_reset",
}
