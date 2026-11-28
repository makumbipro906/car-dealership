export function whatsappHref(message: string) {
  return `https://api.whatsapp.com/send?text=${encodeURIComponent(message)}`
}
