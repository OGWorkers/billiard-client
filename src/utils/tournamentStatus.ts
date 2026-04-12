export const TOURNAMENT_STATUS_LABELS: Record<string, string> = {
  upcoming: "Предстоит",
  ongoing: "В процессе",
  finished: "Завершен",
};

export function tournamentStatusLabel(status: string | null | undefined): string {
  if (status == null || status === "") {
    return "—";
  }
  return TOURNAMENT_STATUS_LABELS[status] ?? status;
}
