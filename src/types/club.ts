import type { ClubManagerResponse } from "@/types/user";

export type Club = {
  id: number; 
  name: string;
  description: string;
  photoUrl: string;

  managers: ClubManagerResponse[];
  
  country: string;
  city: string;
  address: string;
  latitude: number;
  longitude: number;

  tablesCount: number;

  contactPhone: string | null;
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
  latitude?: number;
  longitude?: number;
  
  tablesCount: number;
  contactPhone?: string | null;
};

export type UpdateClubRequest = {
  name: string;
  description: string;

  photoUrl?: string;

  country: string;
  city: string;
  address: string;
  latitude?: number;
  longitude?: number;
  
  tablesCount: number;
  contactPhone?: string | null;
};