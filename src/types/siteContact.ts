export type SiteContactSettings = {
  telegramUrl: string | null;
  whatsappUrl: string | null;
  phone: string | null;
  email: string | null;
  address: string | null;
  company: string | null;
  inn: string | null;
  kpp: string | null;
  ogrn: string | null;
  legalAddress: string | null;
  bank: string | null;
  bik: string | null;
  correspondentAccount: string | null;
  checkingAccount: string | null;
  updatedAt?: string;
};

export type UpdateSiteContactSettingsRequest = Partial<
  Omit<SiteContactSettings, "updatedAt">
>;

export const DEFAULT_SITE_CONTACT_SETTINGS: SiteContactSettings = {
  telegramUrl: "https://t.me/billiard_support",
  whatsappUrl: "https://wa.me/77000000000",
  phone: "+7 (700) 000-00-00",
  email: "support@billiard.kz",
  address: null,
  company: null,
  inn: null,
  kpp: null,
  ogrn: null,
  legalAddress: null,
  bank: null,
  bik: null,
  correspondentAccount: null,
  checkingAccount: null,
};
