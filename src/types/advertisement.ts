export type AdvertisementBanner = {
  id: number;
  title: string;
  subtitle?: string;
  imageUrl: string;
  href: string;
  ctaLabel?: string;
  isExternal?: boolean;
  sortOrder?: number;
  createdAt?: string;
};

export type CreateAdvertisementRequest = {
  title: string;
  subtitle?: string;
  imageUrl: string;
  href: string;
  ctaLabel?: string;
  isExternal?: boolean;
  sortOrder?: number;
};

export type UpdateAdvertisementRequest = Partial<CreateAdvertisementRequest>;

export type AdvertisementBannersPage = {
  data: AdvertisementBanner[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
};
