import Medusa from "@medusajs/js-sdk"

/**
 * Client Admin — SÉRIEURS uniquement. Ne jamais importer ce fichier depuis un
 * composant client : la clé API admin ne doit jamais être expédiée au
 * navigateur. Utilisé pour le suivi de commande invité.
 */
const adminSdk = new Medusa({
  baseUrl:
    process.env.MEDUSA_BACKEND_URL ||
    process.env.NEXT_PUBLIC_MEDUSA_BACKEND_URL ||
    "http://localhost:9000",
  apiKey: process.env.MEDUSA_ADMIN_API_KEY || "",
})

export interface TrackedOrderItem {
  title: string
  quantity: number
  unit_price: number
  total: number
}

export interface TrackedOrder {
  id: string
  display_id: number
  email: string
  status: string
  fulfillment_status: string
  payment_status: string
  total: number
  currency_code: string
  created_at: string
  items: TrackedOrderItem[]
  shipping_address?: {
    first_name?: string
    last_name?: string
    city?: string
    country_code?: string
  }
}

export type TrackResult =
  | { order: TrackedOrder }
  | { error: "admin_key_missing" }
  | { error: "not_found" }

export async function trackOrder(
  displayId: string,
  email: string
): Promise<TrackResult> {
  if (!process.env.MEDUSA_ADMIN_API_KEY) {
    return { error: "admin_key_missing" }
  }

  const normalized = displayId.replace(/^#/, "").trim()

  const data = await adminSdk.client.fetch<{
    orders?: Array<{
      id: string
      display_id: number
      email: string
      status: string
      fulfillment_status: string
      payment_status: string
      total: number
      currency_code: string
      created_at: string
      items?: Array<{
        title?: string
        quantity?: number
        unit_price?: number
        total?: number
      }>
      shipping_address?: {
        first_name?: string
        last_name?: string
        city?: string
        country_code?: string
      }
    }>
  }>("/admin/orders", {
    method: "GET",
    query: { display_id: normalized, email, limit: 1 },
  })

  const order = data.orders?.[0]
  if (!order) {
    return { error: "not_found" }
  }

  return {
    order: {
      id: order.id,
      display_id: order.display_id,
      email: order.email,
      status: order.status,
      fulfillment_status: order.fulfillment_status,
      payment_status: order.payment_status,
      total: order.total,
      currency_code: order.currency_code,
      created_at: order.created_at,
      items: (order.items || []).map((item) => ({
        title: item.title || "Article",
        quantity: item.quantity || 1,
        unit_price: item.unit_price || 0,
        total: item.total || 0,
      })),
      shipping_address: order.shipping_address,
    },
  }
}
