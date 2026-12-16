/** DHRUVIK's WhatsApp number in wa.me format (country code, no +). */
export const WHATSAPP_NUMBER = "917275791292";

export function whatsappLink(text: string): string {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
}
