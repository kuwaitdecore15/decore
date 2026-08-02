/**
 * WhatsApp handoff helper — builds a wa.me deep link with a pre-filled,
 * URL-encoded message. Used by the quote form: the inquiry is saved to the
 * DB first, then the visitor is sent to WhatsApp to deliver it instantly.
 */

/** Strips everything except digits — wa.me requires international format. */
export function normalizeWhatsAppNumber(phone: string): string {
  return phone.replace(/\D/g, "");
}

export function buildWhatsAppLink(
  phone: string,
  messageLines: string[]
): string {
  const number = normalizeWhatsAppNumber(phone);
  const text = encodeURIComponent(messageLines.filter(Boolean).join("\n"));
  return `https://wa.me/${number}?text=${text}`;
}
