/**
 * Номер для поля `whatsAppPhone` в API: отдельный WhatsApp или тот же, что `phone`
 * (при синке в форме `phoneWhatsApp` копируется из звонка).
 */
export function optionalWhatsAppForApi(phoneCall: string, phoneWhatsApp: string): string | undefined {
  const wa = phoneWhatsApp.trim();
  if (wa.length > 0) return wa;
  const phone = phoneCall.trim();
  return phone.length > 0 ? phone : undefined;
}
