import type { Club } from "@/types/club";
//import type { Bracket } from "@/types/bracket";

export type Tournament = {
  id: number;

  clubId: number;
  club: Club;
  //bracket: Bracket[];

  title: string;
  description: string;
  status: string;
  //bracketType: string;
  startDate: string;
  endDate: string;

  participantsCount: number;
  players: TournamentPlayer[]
};

export type TournamentPlayer = {
	userId: number;
	firstName: string;
	lastName: string;
	photoUrl: string;
}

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

export type UpdateTournamentRequest = {
  title: string;
  description: string;
  
  clubId: number;

  startDate?: string;
}

export type TournamentRegisterRequest = {
  tournamentId: number;
};