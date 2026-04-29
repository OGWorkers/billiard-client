import type { Club } from "@/types/club";
import { Match } from "./match";
//import type { Bracket } from "@/types/bracket";

export type Tournament = {
  id: number;

  clubId: number;
  club: Club;
  bracket: Bracket;

  title: string;
  description: string;
  status: string;
  //bracketType: string;
  startDate: string;
  endDate: string;

  participantsCount: number;
  players: TournamentPlayer[]
};

export type Bracket = {
  type: string;
  matchesRule: "race_to" | "best_of";
  targetValue: number;

  rounds: Round[]
  thirdPlace: Round

    // double elimination
    winnersRounds: Round[]
    losersRounds: Round[]
    grandFinal: Match | null
}

export type Round = {
  round: number;
  matches: Match[];
}

export type TournamentPlayer = {
  id: number;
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

export type TournamentApplication = {
    id: number
    tournamentId: number
    userId: number
    firstName: string
    lastName: string
    middleName: string
    birthDate: string
    email: string
    phone: string
    gender: string
    countryCode: string
    city: string
    bio: string
    status: "pending" | "approved" | "rejected"
    createdAt: string
}

export type CreateTournamentApplicationRequest = {
    tournamentId: number
    firstName: string
    lastName: string
    middleName: string
    birthDate: string
    email: string
    phone: string
    gender: string
    countryCode: string
    city: string
    bio: string
}

export type CreateTournamentRequest = {
  title: string;
  description?: string;

  managerId?: number;

  clubId: number;

  startDate?: string;

  bracket: UpdateBracketRequest;
};

export type UpdateTournamentRequest = {
  title: string;
  description?: string;

  clubId: number;

  startDate?: string;

  bracket?: UpdateBracketRequest;
}

export type UpdateBracketRequest = {
  type: string;
  matchesRule: string;
  targetValue: number;
  hasThirdPlace: boolean;
}

export type TournamentRegisterRequest = {
  tournamentId: number;
};