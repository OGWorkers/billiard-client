import { api } from "@/lib/api";
import type {
  AdvertisementBanner,
  AdvertisementBannersPage,
  CreateAdvertisementRequest,
  UpdateAdvertisementRequest,
} from "@/types/advertisement";

const MAX_ADVERTISEMENTS = 5;

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object";
}

function asString(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function asNumber(value: unknown): number {
  return typeof value === "number" && Number.isFinite(value) ? value : 0;
}

function asBoolean(value: unknown): boolean {
  return typeof value === "boolean" ? value : false;
}

function normalizeBanner(raw: unknown, index: number): AdvertisementBanner | null {
  if (!isRecord(raw)) return null;

  const id =
    asNumber(raw.id) ||
    asNumber(raw.bannerId) ||
    asNumber(raw.announcementId) ||
    index + 1;

  const title =
    asString(raw.title) ||
    asString(raw.name) ||
    asString(raw.tournamentTitle) ||
    "Анонс чемпионата";

  const subtitle = asString(raw.subtitle) || asString(raw.description) || undefined;

  const imageUrl =
    asString(raw.imageUrl) ||
    asString(raw.bannerUrl) ||
    asString(raw.previewImage) ||
    asString(raw.coverUrl);

  const href =
    asString(raw.href) ||
    asString(raw.targetUrl) ||
    asString(raw.url) ||
    asString(raw.link);

  if (!imageUrl || !href) return null;

  const ctaLabel = asString(raw.ctaLabel) || asString(raw.buttonText) || "Смотреть";
  const isExternal = asBoolean(raw.isExternal) || /^https?:\/\//i.test(href);

  return {
    id,
    title,
    subtitle,
    imageUrl,
    href,
    ctaLabel,
    isExternal,
  };
}

function extractPayloadItems(payload: unknown): unknown[] {
  if (Array.isArray(payload)) return payload;
  if (!isRecord(payload)) return [];

  const fromData = payload.data;
  if (Array.isArray(fromData)) return fromData;

  if (isRecord(fromData)) {
    if (Array.isArray(fromData.items)) return fromData.items;
    if (Array.isArray(fromData.banners)) return fromData.banners;
  }

  if (Array.isArray(payload.items)) return payload.items;
  if (Array.isArray(payload.banners)) return payload.banners;

  return [];
}

const ADMIN_API = "/admin/advertisements";

function extractPageMeta(
  body: unknown,
  fallbackPage: number,
  fallbackLimit: number,
  itemsCount: number,
): AdvertisementBannersPage["meta"] {
  if (!isRecord(body)) {
    return { total: itemsCount, page: fallbackPage, limit: fallbackLimit, totalPages: 1 };
  }
  const meta = isRecord(body.meta) ? body.meta : body;
  const total = asNumber(meta.total) || itemsCount;
  const page = asNumber(meta.page) || fallbackPage;
  const limit = asNumber(meta.limit) || fallbackLimit;
  const totalPages = asNumber(meta.totalPages) || Math.max(1, Math.ceil(total / limit));
  return { total, page, limit, totalPages };
}

class AdvertisementService {
  // ── Admin CRUD ────────────────────────────────────────────────────────────

  async getAll(params: {
    page?: number;
    limit?: number;
    search?: string;
  }): Promise<AdvertisementBannersPage> {
    const { page = 1, limit = 20, search } = params;
    const query: Record<string, string | number> = { page, limit };
    if (search) query.search = search;

    const res = await api.get<unknown>(ADMIN_API, { params: query });
    const items = extractPayloadItems(res.data)
      .map((item, index) => normalizeBanner(item, index))
      .filter((item): item is AdvertisementBanner => Boolean(item));

    const meta = extractPageMeta(res.data, page, limit, items.length);
    return { data: items, meta };
  }

  async create(data: CreateAdvertisementRequest): Promise<AdvertisementBanner> {
    const res = await api.post<unknown>(ADMIN_API, data);
    const raw = isRecord(res.data) && isRecord(res.data.data) ? res.data.data : res.data;
    const banner = normalizeBanner(raw, 0);
    if (!banner) throw new Error("Некорректный ответ сервера");
    return banner;
  }

  async update(id: number, data: UpdateAdvertisementRequest): Promise<AdvertisementBanner> {
    const res = await api.patch<unknown>(`${ADMIN_API}/${id}`, data);
    const raw = isRecord(res.data) && isRecord(res.data.data) ? res.data.data : res.data;
    const banner = normalizeBanner(raw, 0);
    if (!banner) throw new Error("Некорректный ответ сервера");
    return banner;
  }

  async delete(id: number): Promise<void> {
    await api.delete(`${ADMIN_API}/${id}`);
  }

  // ── Public ────────────────────────────────────────────────────────────────

  async getHomePage(limit = 5): Promise<AdvertisementBanner[]> {
    const normalizedLimit = Math.min(Math.max(limit, 1), MAX_ADVERTISEMENTS);

    try {
      const response = await api.get(`/advertisements/home-banners?limit=${normalizedLimit}`);
      const items = extractPayloadItems(response.data)
        .map((item, index) => normalizeBanner(item, index))
        .filter((item): item is AdvertisementBanner => Boolean(item));

      if (items.length > 0) {
        return items.slice(0, normalizedLimit);
      }
    } catch {
      try {
        const legacyResponse = await api.get(`/announcements/home-banners?limit=${normalizedLimit}`);
        const legacyItems = extractPayloadItems(legacyResponse.data)
          .map((item, index) => normalizeBanner(item, index))
          .filter((item): item is AdvertisementBanner => Boolean(item));

        if (legacyItems.length > 0) {
          return legacyItems.slice(0, normalizedLimit);
        }
      } catch {
        // return empty list, UI will render visual placeholder banner
      }
    }

    return [];
  }
}

export const advertisementService = new AdvertisementService();
