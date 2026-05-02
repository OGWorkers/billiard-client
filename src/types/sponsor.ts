export type SponsorCurrency = "KZT" | "RUB";
export type SponsorTier = "regular" | "featured";

export type Sponsor = {
  id: number;
  name: string;
  amount: number;
  currency: SponsorCurrency;
  tier: SponsorTier;
  createdAt: string;
  updatedAt: string;
};

export type SponsorSortField = "createdAt" | "amount";
export type SortOrder = "asc" | "desc";

export interface GetSponsorsParams {
  page: number;
  limit: number;
  search?: string;
  currency?: SponsorCurrency;
  tier?: SponsorTier;
  sort?: SponsorSortField;
  order?: SortOrder;
}

export interface PaginatedResponse<T> {
  data: T[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPrevPage: boolean;
  };
}

export type CreateSponsorRequest = {
  name: string;
  amount: number;
  currency: SponsorCurrency;
  tier?: SponsorTier;
};

export type UpdateSponsorRequest = Partial<CreateSponsorRequest>;
