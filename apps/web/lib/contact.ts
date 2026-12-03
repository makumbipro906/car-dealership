import { dealership } from "./dealership"

/**
 * Opens a WhatsApp chat with the dealership and pre-fills the message.
 * Falls back to a share-style draft if no number is configured.
 */
export function whatsappHref(message: string, number: string = dealership.whatsapp) {
  const text = encodeURIComponent(message)
  return number ? `https://wa.me/${number}?text=${text}` : `https://api.whatsapp.com/send?text=${text}`
}

/** A draft with no recipient, for cases where the visitor chooses the contact. */
export function whatsappDraftHref(message: string) {
  return `https://api.whatsapp.com/send?text=${encodeURIComponent(message)}`
}
