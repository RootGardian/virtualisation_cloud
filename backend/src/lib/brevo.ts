/**
 * Envoi d'emails transactionnels via Brevo — backend Medusa.
 * Utilisé par les subscribers (ex. réinitialisation de mot de passe).
 */

const BREVO_API_URL = "https://api.brevo.com/v3/smtp/email"

interface SendEmailInput {
  to: string
  subject: string
  html: string
}

export async function sendBrevoEmail({
  to,
  subject,
  html,
}: SendEmailInput): Promise<void> {
  const apiKey = process.env.BREVO_API_KEY
  if (!apiKey) {
    return
  }

  const senderEmail =
    process.env.BREVO_SENDER_EMAIL || "bonjour@shakur-epicerie.fr"
  const senderName = process.env.BREVO_SENDER_NAME || "SHAKÛR ÉPICERIE"

  await fetch(BREVO_API_URL, {
    method: "POST",
    headers: {
      "api-key": apiKey,
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify({
      sender: { name: senderName, email: senderEmail },
      to: [{ email: to }],
      subject,
      htmlContent: html,
    }),
  })
}

export function resetPasswordEmailHtml(resetUrl: string): string {
  return `
    <div style="font-family: Georgia, 'Times New Roman', serif; color: #241714; max-width: 600px; margin: 0 auto; background: #FAF7F2; border: 1px solid #B38B59;">
      <div style="background: #653226; padding: 26px 24px; text-align: center;">
        <p style="margin: 0; color: #D9BC8C; font-size: 22px; letter-spacing: 0.2em;">SHAKÛR</p>
        <p style="margin: 4px 0 0; color: #B38B59; font-size: 11px; letter-spacing: 0.35em; text-transform: uppercase;">Épicerie fine</p>
      </div>
      <div style="padding: 28px 24px;">
        <h1 style="margin: 0 0 12px; color: #653226; font-size: 20px; font-weight: normal;">Réinitialisez votre mot de passe</h1>
        <p style="margin: 0 0 20px; color: #7E6852; font-size: 15px; line-height: 1.6;">
          Vous avez demandé la réinitialisation de votre mot de passe. Cliquez sur le bouton ci-dessous pour en définir un nouveau (lien valable 15 minutes).
        </p>
        <p style="text-align: center; margin: 24px 0;">
          <a href="${resetUrl}" style="display: inline-block; background: #653226; color: #FFFFFF; text-decoration: none; padding: 12px 28px; border-radius: 9999px; font-size: 13px; letter-spacing: 0.1em; text-transform: uppercase;">Définir mon mot de passe</a>
        </p>
        <p style="margin: 20px 0 0; color: #7E6852; font-size: 13px;">
          Si le bouton ne fonctionne pas, copiez ce lien dans votre navigateur :<br />
          <a href="${resetUrl}" style="color: #653226; word-break: break-all;">${resetUrl}</a>
        </p>
      </div>
    </div>
  `
}
