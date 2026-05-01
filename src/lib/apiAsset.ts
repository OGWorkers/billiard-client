const DEFAULT_API_BASE_URL = "http://localhost:8080";

export function getApiBaseUrl(): string {
  return (process.env.NEXT_PUBLIC_API_BASE_URL || DEFAULT_API_BASE_URL).replace(/\/$/, "");
}

export function toApiAssetUrl(value?: string | null): string {
  const normalized = value?.trim() || "";

  if (!normalized) return "";
  if (normalized.startsWith("data:")) return normalized;
  if (/^https?:\/\//i.test(normalized)) return normalized;

  const baseUrl = getApiBaseUrl();
  return normalized.startsWith("/")
    ? `${baseUrl}${normalized}`
    : `${baseUrl}/${normalized}`;
}
