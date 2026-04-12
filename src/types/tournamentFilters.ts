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

export function isDefaultTournamentFilterState(v: TournamentFilterState): boolean {
  const d = defaultTournamentFilterState();
  return (
    v.status === d.status &&
    v.titleQuery === d.titleQuery &&
    v.organizerQuery === d.organizerQuery &&
    v.dateFrom === d.dateFrom &&
    v.dateTo === d.dateTo
  );
}
