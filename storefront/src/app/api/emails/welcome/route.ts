import { NextResponse } from "next/server"
import { sendBrevoEmail, welcomeEmailHtml } from "@/lib/brevo"

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}))
    const email = String(body?.email || "").trim()
    const firstName = String(body?.first_name || "").trim()

    if (!email) {
      return NextResponse.json({ error: "missing_email" }, { status: 400 })
    }

    const result = await sendBrevoEmail({
      to: email,
      subject: "Bienvenue chez SHAKÛR ÉPICERIE",
      html: welcomeEmailHtml(firstName),
    })

    if (!result.ok) {
      return NextResponse.json({ error: result.error }, { status: 502 })
    }

    return NextResponse.json({ ok: true })
  } catch {
    return NextResponse.json({ error: "server_error" }, { status: 500 })
  }
}
