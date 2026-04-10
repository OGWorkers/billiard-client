import type { User } from "@/types/user";
import type { Club } from "@/types/club";

export type Tournament = {
  id: number;
  clubId: number;
  club: Club;
  title: string;
  description: string;
  photoUrl: string;
  managers?: User[];
  address: string;
  latitude: number;
  longitude: number;
  tablesCount: number;
  contactPhone: string | null;
  createdAt: string;
  updatedAt: string;
};

export type CreateTournamentRequest = {
  clubId: number;
  title: string;
  description: string;
  photoUrl?: string;
  managerIds?: number[];
  address: string;
  latitude?: number;
  longitude?: number;
  tablesCount: number;
  contactPhone?: string | null;
};

export type UpdateTournamentRequest = Partial<CreateTournamentRequest>;
