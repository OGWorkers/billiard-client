
export function toRfc3339Time(birthDate?: string): string | undefined {
  const value = birthDate?.trim();
  if (!value) return undefined;

  // HTML date input returns YYYY-MM-DD; backend expects RFC3339 for time.Time.
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return `${value}T00:00:00Z`;
  }

  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) {
    return value;
  }

  return parsed.toISOString();
}