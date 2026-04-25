/**
 * Избранные объявления на клиенте: один ключ в localStorage для ленты, карточки и профиля.
 */

export const ANNOUNCEMENT_FAVORITES_KEY = "billiard_favorite_announcements" as const;

export function readAnnouncementFavoriteIds(): number[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(ANNOUNCEMENT_FAVORITES_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .map((value) => Number(value))
      .filter((value) => Number.isFinite(value) && value > 0);
  } catch {
    return [];
  }
}

export function writeAnnouncementFavoriteIds(ids: number[]): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(ANNOUNCEMENT_FAVORITES_KEY, JSON.stringify(ids));
  } catch {
    // quota / приватный режим
  }
}

export function toggleAnnouncementFavoriteId(current: number[], id: number): number[] {
  return current.includes(id) ? current.filter((itemId) => itemId !== id) : [...current, id];
}
