/**
 * Ввод телефона как при регистрации: только цифры приводятся к виду +7 XXX XXX-XX-XX.
 */
export function formatPhoneNumber(value: string): string {
  const digits = value.replace(/\D/g, "");
  if (!digits) return "";

  let normalized = digits;
  if (normalized[0] === "8") {
    normalized = `7${normalized.slice(1)}`;
  } else if (normalized[0] !== "7") {
    normalized = `7${normalized}`;
  }

  const phoneDigits = normalized.slice(1, 11);
  const part1 = phoneDigits.slice(0, 3);
  const part2 = phoneDigits.slice(3, 6);
  const part3 = phoneDigits.slice(6, 8);
  const part4 = phoneDigits.slice(8, 10);

  let result = "+7";

  if (part1) result += ` ${part1}`;
  if (part2) result += ` ${part2}`;
  if (part3) result += `-${part3}`;
  if (part4) result += `-${part4}`;

  return result;
}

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
