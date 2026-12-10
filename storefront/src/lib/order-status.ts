/** Libellés français des statuts de commande Medusa v2. */

export function orderStatusLabel(status?: string): string {
  switch (status) {
    case "pending":
      return "En attente"
    case "completed":
      return "Confirmée"
    case "draft":
      return "Brouillon"
    case "archived":
      return "Archivée"
    case "canceled":
      return "Annulée"
    case "requires_action":
      return "Action requise"
    default:
      return status || "—"
  }
}

export function fulfillmentStatusLabel(status?: string): string {
  switch (status) {
    case "not_fulfilled":
      return "En préparation"
    case "fulfilled":
    case "shipped":
      return "Expédiée"
    case "partially_fulfilled":
    case "partially_shipped":
      return "Partiellement expédiée"
    case "returned":
      return "Retournée"
    case "partially_returned":
      return "Partiellement retournée"
    case "canceled":
      return "Annulée"
    case "requires_action":
      return "Action requise"
    default:
      return status || "—"
  }
}

export function paymentStatusLabel(status?: string): string {
  switch (status) {
    case "captured":
      return "Payée"
    case "authorized":
      return "Autorisée"
    case "pending":
      return "En attente"
    case "not_paid":
      return "Non payée"
    case "refunded":
      return "Remboursée"
    case "partially_refunded":
      return "Partiellement remboursée"
    case "canceled":
      return "Annulée"
    case "requires_action":
      return "Action requise"
    default:
      return status || "—"
  }
}
