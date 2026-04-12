export type TournamentStatusFilter = "all" | "upcoming" | "ongoing" | "finished";

export type TournamentFilterState = {
  status: TournamentStatusFilter;
  titleQuery: string;
  organizerQuery: string;
  dateFrom: string;
  dateTo: string;
};

export function defaultTournamentFilterState(): TournamentFilterState {
  return {
    status: "all",
    titleQuery: "",
    organizerQuery: "",
    dateFrom: "",
    dateTo: "",
  };
}
