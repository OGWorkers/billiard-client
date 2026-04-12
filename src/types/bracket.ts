export type Bracket = {
  id: number;
  tournamentId: number;
  name: string;
  description: string;
  createdAt: string;
  updatedAt: string;
};

export type BracketSlot =
  | { kind: "player"; playerId: number }
  | { kind: "bye" }
  | { kind: "tbd" };

export type BracketMatch = {
  indexInRound: number;
  top: BracketSlot;
  bottom: BracketSlot;
};

export type BracketRound = {
  order: number;
  title: string;
  matches: BracketMatch[];
};

export type SingleEliminationBracket = {
  format: "single_elimination";
  maxParticipants: number;
  rounds: BracketRound[];
};

export const SINGLE_ELIMINATION_MAX_PARTICIPANTS = 32;
