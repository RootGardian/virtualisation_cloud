import { NextResponse } from "next/server"
import { sendBrevoEmail, contactAutoReplyHtml } from "@/lib/brevo"

interface ContactPayload {
  name?: string
  email?: string
  subject?: string
  orderNumber?: string
  message?: string
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as ContactPayload
    const name = body.name?.trim() || ""
    const email = body.email?.trim() || ""
    const subject = body.subject?.trim() || "Demande d'information"
    const orderNumber = body.orderNumber?.trim() || ""
    const message = body.message?.trim() || ""

    if (!name || !email || !message) {
      return NextResponse.json(
        { error: "Veuillez renseigner votre nom, votre e-mail et votre message." },
        { status: 400 }
      )
    }

    const senderEmail =
      process.env.BREVO_SENDER_EMAIL || "bonjour@shakur-epicerie.fr"
    const receiverEmail =
      process.env.CONTACT_RECEIVER_EMAIL || senderEmail

    const htmlContent = `
      <div style="font-family: Georgia, serif; color: #241714; max-width: 600px; margin: 0 auto; border: 1px solid #B38B59; padding: 24px; background: #FAF7F2;">
        <h2 style="color: #653226; margin-top: 0;">Nouveau message — SHAKÛR ÉPICERIE</h2>
        <p><strong>Nom :</strong> ${name}</p>
        <p><strong>E-mail :</strong> ${email}</p>
        <p><strong>Objet :</strong> ${subject}</p>
        ${orderNumber ? `<p><strong>N° de commande :</strong> ${orderNumber}</p>` : ""}
        <hr style="border: none; border-top: 1px solid #B38B59; margin: 16px 0;" />
        <p style="white-space: pre-line;">${message}</p>
      </div>
    `

    const result = await sendBrevoEmail({
      to: receiverEmail,
      replyTo: { email, name },
      subject: `[Contact Shakûr] ${subject}`,
      html: htmlContent,
    })

    if (!result.ok) {
      return NextResponse.json(
        { error: `Erreur Brevo : ${result.error}` },
        { status: 502 }
      )
    }

    // Auto-réponse au client (non bloquante)
    await sendBrevoEmail({
      to: email,
      subject: "Nous avons bien reçu votre message — SHAKÛR ÉPICERIE",
      html: contactAutoReplyHtml(name),
    }).catch(() => {})

    return NextResponse.json({ ok: true })
  } catch {
    return NextResponse.json(
      { error: "Impossible de traiter votre demande pour le moment." },
      { status: 500 }
    )
  }
}

