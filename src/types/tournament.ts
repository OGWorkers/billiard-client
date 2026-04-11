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
  //bracketType: string;

  startDate: string;
  endDate: string;

  participantsCount: number;
  status: string;
};

export type TournamentListItem = {
  id: number;

  club: Club;

  title: string;
  description: string;

  startDate: string;
  endDate: string;

  participantsCount: number;
  status: string;
};

export type CreateTournamentRequest = {
  title: string;
  description: string;
  
  managerId?: number;

  clubId: number;
};

export type UpdateTournamentRequest = Partial<CreateTournamentRequest>;
