import type { User } from "@/types/user";
import type { Club } from "@/types/club";
//import type { Bracket } from "@/types/bracket";

export type Tournament = {
  id: number;
  clubId: number;

  club: Club;
  managers?: User[];
  //bracket: Bracket[];

  title: string;
  description: string;

  address: string;
  //bracketType: string;

  latitude: number;
  longitude: number;

  createdAt: string;
  updatedAt: string;
};

export type CreateTournamentRequest = {
  clubId: number;
  title: string;
  description: string;
  managerIds?: number[];
  address: string;
  latitude?: number;
  longitude?: number;
};

export type UpdateTournamentRequest = Partial<CreateTournamentRequest>;
