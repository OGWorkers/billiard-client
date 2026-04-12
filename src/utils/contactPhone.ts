/** Проверка контактного телефона. */
export function isValidContactPhone(raw: string): boolean {
  const trimmed = raw.trim();
  if (!trimmed) return false;

  const digits = raw.replace(/\D/g, "");

  if (trimmed.startsWith("+7")) {
    return trimmed.length >= 12 && digits.length === 11 && digits[0] === "7";
  }

  if (trimmed.startsWith("8")) {
    return trimmed.length >= 11 && digits.length === 11 && digits[0] === "8";
  }

  if (digits.length === 10) return true;
  if (digits.length === 11 && (digits[0] === "7" || digits[0] === "8")) return true;
  return false;
}
