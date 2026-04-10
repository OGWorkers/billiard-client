import type { User } from "@/types/user";

export type Club = {
  id: number;
  name: string;
  description: string;
  photoUrl: string;
  managers?: User[];
  country: string;
  city: string;
  address: string;
  latitude: number;
  longitude: number;
  tablesCount: number;
  contactPhone: string | null;
  createdAt: string;
  updatedAt: string;
};

export type CreateClubRequest = {
  name: string;
  description: string;
  photoUrl?: string;
  managerIds?: number[];
  country: string;
  city: string;
  address: string;
  latitude?: number;
  longitude?: number;
  tablesCount: number;
  contactPhone?: string | null;
};

export type UpdateClubRequest = Partial<CreateClubRequest>;
