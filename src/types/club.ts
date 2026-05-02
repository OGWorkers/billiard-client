import type { ClubManagerResponse } from "@/types/user";

export type Club = {
  id: number; 
  slug: string;
  name: string;
  description: string;
  photoUrl: string;

  managers: ClubManagerResponse[];
  
  country: string;
  city: string;
  address: string;
  /** Опционально до первого геокодинга или для старых записей */
  latitude?: number | null;
  longitude?: number | null;
  
  tablesCount: number;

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

  country: string;
  city: string;
  address: string;
  /** Не передавать — геокодинг на бэке; либо оба числа для ручной точки */
  latitude?: number;
  longitude?: number;

  tablesCount: number;
  contactPhone?: string | null;
};

/** Частичное обновление; пустое тело даёт ошибку nothing to update на бэке */
export type UpdateClubRequest = {
  name?: string;
  description?: string;
  photoUrl?: string;
  country?: string;
  city?: string;
  address?: string;
  latitude?: number;
  longitude?: number;
  tablesCount?: number;
  contactPhone?: string | null;
};

/** GET /api/clubs/map — только клубы с обеими координатами в БД */
export type ClubMapMarker = {
  id: number;
  slug: string;
  name: string;
  latitude: number;
  longitude: number;
};