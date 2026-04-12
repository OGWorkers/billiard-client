import type { Tournament } from "@/types/tournament";
import { tournamentStatusLabel } from "./tournamentStatus";

export type InfoField = {
  label: string;
  value: string | number | null;
};

export const buildTournamentInfo = (tournament: Tournament): InfoField[] => {
  const club = tournament.club;

  return [
    { label: "Клуб", value: club?.name ?? "—" },
    { label: "Место проведения", value: club ? `${club.country}, ${club.city}` : "—" },
    { label: "Количество участников", value: tournament.participantsCount ?? "—" },
    { label: "Организатор", value: club?.name ?? "—" },
    { label: "Статус", value: tournamentStatusLabel(tournament.status) },
  ];
};