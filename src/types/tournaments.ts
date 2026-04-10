export type TournamentStatus = "upcoming" | "live" | "finished";

export type Tournament = {
  id: string;
  title: string;
  format: string;
  category: string;
  billiardType: string;
  discipline: string;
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
