import type { HttpTypes } from "@medusajs/types"

/**
 * Formate un montant Medusa v2 (en unité majeure ou mineure selon la devise)
 * dans la locale française. Dans Medusa v2, les montants `calculated_amount`
 * et `amount` sont déjà exprimés dans l'unité de la devise (ex: 12.50 EUR)
 * ou en centimes selon le contexte ; `Intl.NumberFormat` formate proprement.
 */
export function formatPrice(
  amount: number | null | undefined,
  currencyCode = "eur"
): string {
  if (amount === null || amount === undefined) {
    return "Prix sur demande"
  }

  try {
    return new Intl.NumberFormat("fr-FR", {
      style: "currency",
      currency: currencyCode.toUpperCase(),
    }).format(amount)
  } catch {
    return `${amount.toFixed(2)} ${currencyCode.toUpperCase()}`
  }
}

export function getProductPrice(product: HttpTypes.StoreProduct): {
  amount: number | null
  currencyCode: string
} {
  const variant = product.variants?.[0]
  const calc = variant?.calculated_price
  if (calc && typeof calc.calculated_amount === "number") {
    return {
      amount: calc.calculated_amount,
      currencyCode: calc.currency_code || "eur",
    }
  }
  return { amount: null, currencyCode: "eur" }
}

