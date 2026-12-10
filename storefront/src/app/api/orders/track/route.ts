import { NextResponse } from "next/server"
import { trackOrder } from "@/lib/medusa-admin"

export async function POST(request: Request) {
  const body = await request.json().catch(() => ({}))
  const displayId = String(body?.display_id || "").trim()
  const email = String(body?.email || "").trim().toLowerCase()

  if (!displayId || !email) {
    return NextResponse.json({ error: "missing_fields" }, { status: 400 })
  }

  try {
    const result = await trackOrder(displayId, email)

    if ("error" in result) {
      if (result.error === "admin_key_missing") {
        return NextResponse.json({ error: "unavailable" }, { status: 503 })
      }
      return NextResponse.json({ error: "not_found" }, { status: 404 })
    }

    return NextResponse.json({ order: result.order })
  } catch {
    return NextResponse.json({ error: "server_error" }, { status: 500 })
  }
}
