export function isValidEmail(raw: string): boolean {
  const t = raw.trim();
  if (!t) return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(t);
}
