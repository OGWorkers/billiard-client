export type TournamentStatus = "upcoming" | "live" | "finished";

export const TOURNAMENT_BRACKET_TYPES = [
  "single_elimination",
  "double_elimination",
] as const;

export type TournamentBracketType = (typeof TOURNAMENT_BRACKET_TYPES)[number];

export const isTournamentBracketType = (
  value: unknown,
): value is TournamentBracketType =>
  TOURNAMENT_BRACKET_TYPES.includes(value as TournamentBracketType);

export type Tournament = {
  id: string;
  title: string;
  format: string;
  category: string;
  billiardType: string;
  discipline: string;
  bracketType: TournamentBracketType;
  organizer: string;
  address: string;
  city: string;
  club: string;
  startDate: string;
  endDate: string;
  playersCount: number;
  prizeKzt: number;
};

export type TournamentPayload = Omit<Tournament, "id">;
