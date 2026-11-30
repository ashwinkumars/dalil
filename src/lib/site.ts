export const siteUrl = (
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "https://dalil.ae")
).replace(/\/$/, "");

/** International format without +, e.g. 971501234567. Leave empty to hide WhatsApp buttons. */
export const whatsappNumber = (process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "").replace(/[^0-9]/g, "");

export function whatsappLink(text: string, number = whatsappNumber) {
  const t = encodeURIComponent(text);
  return number ? `https://wa.me/${number}?text=${t}` : `https://wa.me/?text=${t}`;
}
