import type { ClubManagerResponse } from "@/types/user";

/** Элемент каталога GET /api/clubs (витрина: адрес и город с учётом фильтров на бэке) */
export type ClubListItem = {
  id: number;
  slug: string;
  name: string;
  description: string;
  photoUrl: string;
  country: string;
  displayCity: string;
  displayAddress: string;
  branchCount: number;
  latitude?: number | null;
  longitude?: number | null;
  contactPhone?: string | null;
  managers?: ClubManagerResponse[];
};

/** Ответ GET /api/clubs с пагинацией */
export type ClubsListResponse = {
  items: ClubListItem[];
  total: number;
  page: number;
  limit: number;
};

export type GetClubsListParams = {
  page?: number;
  limit?: number;
  /** Поисковая строка */
  q?: string;
  city?: string;
  country?: string;
  managerId?: number;
  active?: boolean;
};

export type Club = {
  id: number; 
  slug: string;
  name: string;
  description: string;
  photoUrl: string;

  managers: ClubManagerResponse[];
  
  countryCode?: string;
  country: string;
  city: string;
  address: string;
  /** Опционально до первого геокодинга или для старых записей */
  latitude?: number | null;
  longitude?: number | null;

  /** Устарело: бэк может ещё отдавать; в UI не показываем */
  tablesCount?: number;

  contactPhone: string;
};

export type InvitationStatus = 'pending' | 'accepted' | 'rejected'

export type ClubInvitation = {
    id: number
    clubId: number
    status: InvitationStatus
    createdAt: string

    club: Club
    invitedBy: ClubManagerResponse
}

export type CreateClubRequest = {
  name: string;
  description: string;

  photoUrl?: string;

  countryCode: string;
  city: string;
  address: string;
  /** Не передавать — геокодинг на бэке; либо оба числа для ручной точки */
  latitude?: number;
  longitude?: number;

  contactPhone?: string | null;

  /** Дополнительные филиалы при создании (главный — city/address клуба). */
  branches?: CreateClubBranchRequest[];
};

/** Частичное обновление; пустое тело даёт ошибку nothing to update на бэке */
export type UpdateClubRequest = {
  name?: string;
  description?: string;
  photoUrl?: string;
  countryCode?: string;
  /** Legacy/read-only compatibility for existing responses. */
  country?: string;
  city?: string;
  address?: string;
  latitude?: number;
  longitude?: number;
  contactPhone?: string | null;
};

/** GET /api/clubs/map — маркер = филиал (один клуб — несколько точек) */
export type ClubMapMarker = {
  /** ID филиала */
  id: number;
  clubId: number;
  /** Название клуба (бренд на карте) */
  clubName: string;
  city: string;
  address: string;
  contactPhone?: string | null;
  latitude: number;
  longitude: number;
  /** если бэк отдаёт — удобно для ссылок без merge со списком клубов */
  clubSlug?: string;
};

/** Филиал клуба: GET/POST /api/clubs/{clubId}/branches, PUT/DELETE /api/branches/{id} */
export type ClubBranch = {
  id: number;
  clubId: number;
  city: string;
  address: string;
  contactPhone?: string | null;
  isPrimary?: boolean;
  latitude?: number | null;
  longitude?: number | null;
};

export type CreateClubBranchRequest = {
  city: string;
  address: string;
  contactPhone?: string | null;
  latitude?: number;
  longitude?: number;
};

export type UpdateClubBranchRequest = {
  city?: string;
  address?: string;
  contactPhone?: string | null;
  latitude?: number;
  longitude?: number;
  isPrimary?: boolean;
};

export type ClubApplicationStatus =
  | "pending_review"
  | "approved"
  | "rejected"
  | "cancelled";

export type ClubApplication = {
  id: number;
  status: ClubApplicationStatus;
  name: string;
  description: string;
  countryCode: string;
  city: string;
  address: string;
  latitude?: number | null;
  longitude?: number | null;
  contactPhone?: string | null;
  clubId?: number | null;
  adminComment?: string;
  createdAt: string;
  updatedAt: string;
};