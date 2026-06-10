import { api } from "@/lib/api";
import {
  DEFAULT_SITE_CONTACT_SETTINGS,
  type SiteContactSettings,
  type UpdateSiteContactSettingsRequest,
} from "@/types/siteContact";

const PUBLIC_API = "/site-contact";
const ADMIN_API = "/admin/site-contact";

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object";
}

function asNullableString(value: unknown): string | null {
  if (value === null || value === undefined) return null;
  const trimmed = typeof value === "string" ? value.trim() : "";
  return trimmed || null;
}

type NormalizeOptions = {
  fillContactDefaults?: boolean;
};

function normalizeSettings(raw: unknown, options: NormalizeOptions = {}): SiteContactSettings {
  const { fillContactDefaults = false } = options;

  if (!isRecord(raw)) {
    return fillContactDefaults
      ? { ...DEFAULT_SITE_CONTACT_SETTINGS }
      : {
          ...DEFAULT_SITE_CONTACT_SETTINGS,
          telegramUrl: null,
          whatsappUrl: null,
          phone: null,
          email: null,
        };
  }

  const source = isRecord(raw.data) ? raw.data : raw;
  const contactFallback = fillContactDefaults ? DEFAULT_SITE_CONTACT_SETTINGS : null;

  return {
    telegramUrl:
      asNullableString(source.telegramUrl) ?? contactFallback?.telegramUrl ?? null,
    whatsappUrl:
      asNullableString(source.whatsappUrl) ?? contactFallback?.whatsappUrl ?? null,
    phone: asNullableString(source.phone) ?? contactFallback?.phone ?? null,
    email: asNullableString(source.email) ?? contactFallback?.email ?? null,
    address: asNullableString(source.address),
    company: asNullableString(source.company),
    inn: asNullableString(source.inn),
    kpp: asNullableString(source.kpp),
    ogrn: asNullableString(source.ogrn),
    legalAddress: asNullableString(source.legalAddress),
    bank: asNullableString(source.bank),
    bik: asNullableString(source.bik),
    correspondentAccount: asNullableString(source.correspondentAccount),
    checkingAccount: asNullableString(source.checkingAccount),
    updatedAt: asNullableString(source.updatedAt) ?? undefined,
  };
}

function toPayload(data: UpdateSiteContactSettingsRequest): UpdateSiteContactSettingsRequest {
  const payload: UpdateSiteContactSettingsRequest = {};

  for (const [key, value] of Object.entries(data) as Array<
    [keyof UpdateSiteContactSettingsRequest, string | number | null | undefined]
  >) {
    if (value === undefined) continue;
    if (typeof value === "string") {
      (payload as Record<string, string | null>)[key] = value.trim() || null;
    }
  }

  return payload;
}

class SiteContactService {
  async getPublic(): Promise<SiteContactSettings> {
    try {
      const res = await api.get<unknown>(PUBLIC_API);
      return normalizeSettings(res.data, { fillContactDefaults: true });
    } catch {
      return { ...DEFAULT_SITE_CONTACT_SETTINGS };
    }
  }

  async getAdmin(): Promise<SiteContactSettings> {
    const res = await api.get<unknown>(ADMIN_API);
    return normalizeSettings(res.data);
  }

  async update(data: UpdateSiteContactSettingsRequest): Promise<SiteContactSettings> {
    const res = await api.patch<unknown>(ADMIN_API, toPayload(data));
    return normalizeSettings(res.data);
  }
}

export const siteContactService = new SiteContactService();

export function buildTelHref(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  if (!digits) return "";
  return digits.startsWith("7") ? `+${digits}` : `+${digits}`;
}

export function displayOrFallback(value: string | null | undefined, fallback = "Не указано"): string {
  const trimmed = value?.trim();
  return trimmed || fallback;
}
