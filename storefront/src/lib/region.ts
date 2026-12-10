import { cookies } from "next/headers"
import { sdk } from "@/lib/medusa"

/**
 * Récupère la région active pour les appels serveur (prix du catalogue).
 * Priorité au cookie `region_id` écrit par le sélecteur de région ; sinon,
 * repli sur la première région.
 */
export async function getActiveRegionId(): Promise<string | undefined> {
  const cookieStore = await cookies()
  const cookieRegion = cookieStore.get("region_id")?.value
  if (cookieRegion) {
    return cookieRegion
  }

  const { regions } = await sdk.store.region.list({ limit: 1 })
  return regions?.[0]?.id
}
