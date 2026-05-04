/**
 * Избранные объявления в localStorage: отдельный ключ на каждого пользователя (userId).
 */

/** Устаревший глобальный ключ (до привязки к userId) */
export const LEGACY_ANNOUNCEMENT_FAVORITES_KEY = "billiard_favorite_announcements" as const;

const FAVORITES_KEY_PREFIX = "billiard_favorite_announcements_u" as const;

export function getAnnouncementFavoritesStorageKey(userId: number): string {
  return `${FAVORITES_KEY_PREFIX}${userId}`;
}

export function readAnnouncementFavoriteIds(userId: number | null | undefined): number[] {
  if (userId == null || !Number.isFinite(userId) || userId <= 0) return [];
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(getAnnouncementFavoritesStorageKey(userId));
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

export function writeAnnouncementFavoriteIds(userId: number, ids: number[]): void {
  if (!Number.isFinite(userId) || userId <= 0) return;
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(getAnnouncementFavoritesStorageKey(userId), JSON.stringify(ids));
  } catch {
    // quota / приватный режим
  }
}

export function toggleAnnouncementFavoriteId(current: number[], id: number): number[] {
  return current.includes(id) ? current.filter((itemId) => itemId !== id) : [...current, id];
}
