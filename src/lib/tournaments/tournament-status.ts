import type { TournamentStatus } from "@/types/tournaments";

const toTime = (dateIso: string): number => new Date(dateIso).getTime();

export const getTournamentStatus = (
  startDate: string,
  endDate: string,
): TournamentStatus => {
  const now = Date.now();
  const start = toTime(startDate);
  const end = toTime(endDate);

  if (now < start) {
    return "upcoming";
  }

  if (now >= start && now <= end) {
    return "live";
  }

  return "finished";
};

export const getStatusLabel = (status: TournamentStatus): string => {
  const labels: Record<TournamentStatus, string> = {
    upcoming: "Скоро",
    live: "Идет",
    finished: "Завершен",
  };

  return labels[status];
};
