/**
 * Избранные объявления в localStorage: отдельный ключ на каждого пользователя (userId).
 */

/** Устаревший глобальный ключ (до привязки к userId) */
export const LEGACY_ANNOUNCEMENT_FAVORITES_KEY = "billiard_favorite_announcements" as const;

const FAVORITES_KEY_PREFIX = "billiard_favorite_announcements_u" as const;
const FAVORITE_SLUGS_KEY_PREFIX = "billiard_favorite_announcement_slugs_u" as const;

export type AnnouncementFavoriteRef = {
  id: number;
  slug?: string;
};

export function getAnnouncementFavoritesStorageKey(userId: number): string {
  return `${FAVORITES_KEY_PREFIX}${userId}`;
}

function getAnnouncementFavoriteSlugsStorageKey(userId: number): string {
  return `${FAVORITE_SLUGS_KEY_PREFIX}${userId}`;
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

export function readAnnouncementFavoriteSlugMap(
  userId: number | null | undefined,
): Record<number, string> {
  if (userId == null || !Number.isFinite(userId) || userId <= 0) return {};
  if (typeof window === "undefined") return {};
  try {
    const raw = localStorage.getItem(getAnnouncementFavoriteSlugsStorageKey(userId));
    if (!raw) return {};
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return {};

    return Object.fromEntries(
      Object.entries(parsed)
        .map(([key, value]) => [Number(key), String(value ?? "").trim()] as const)
        .filter(([id, slug]) => Number.isFinite(id) && id > 0 && slug.length > 0),
    );
  } catch {
    return {};
  }
}

export function upsertAnnouncementFavoriteSlugs(
  userId: number | null | undefined,
  items: AnnouncementFavoriteRef[],
): void {
  if (userId == null || !Number.isFinite(userId) || userId <= 0) return;
  if (typeof window === "undefined") return;

  const additions = items
    .map((item) => ({ id: Number(item.id), slug: String(item.slug ?? "").trim() }))
    .filter((item) => Number.isFinite(item.id) && item.id > 0 && item.slug.length > 0);

  if (additions.length === 0) return;

  try {
    const current = readAnnouncementFavoriteSlugMap(userId);
    additions.forEach((item) => {
      current[item.id] = item.slug;
    });
    localStorage.setItem(getAnnouncementFavoriteSlugsStorageKey(userId), JSON.stringify(current));
  } catch {
    // quota / приватный режим
  }
}

export function removeAnnouncementFavoriteSlugs(
  userId: number | null | undefined,
  ids: number[],
): void {
  if (userId == null || !Number.isFinite(userId) || userId <= 0) return;
  if (typeof window === "undefined") return;
  if (ids.length === 0) return;

  try {
    const current = readAnnouncementFavoriteSlugMap(userId);
    let changed = false;
    ids.forEach((id) => {
      if (id in current) {
        delete current[id];
        changed = true;
      }
    });
    if (changed) {
      localStorage.setItem(getAnnouncementFavoriteSlugsStorageKey(userId), JSON.stringify(current));
    }
  } catch {
    // quota / приватный режим
  }
}

export function resolveAnnouncementFavoriteRefs(
  userId: number | null | undefined,
  ids: number[],
): Array<{ id: number; key: number | string }> {
  const slugMap = readAnnouncementFavoriteSlugMap(userId);
  return ids.map((id) => ({ id, key: slugMap[id] || id }));
}

export function toggleAnnouncementFavoriteId(current: number[], id: number): number[] {
  return current.includes(id) ? current.filter((itemId) => itemId !== id) : [...current, id];
}
