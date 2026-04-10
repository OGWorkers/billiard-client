import { BaseService } from "@/services/base/baseService";
import { TournamentModel, type OrganizerType, type TournamentStatus } from "@/services/tournaments/tournament.model";

export type TournamentStatusLabel = "Идет" | "Завершен" | "Скоро";

export type TournamentView = {
  id: string;
  statusLabel: TournamentStatusLabel;
  startAtLabel: string;
  name: string;
  country: string;
  city: string;
  organizerTypeLabel: string;
  organizerName: string;
  participantsCount: number;
  bracket: string;
};

export type TournamentCreatePayload = {
  name: string;
  startAt: Date;
  endAt: Date;
  description: string;
  country: string;
  city: string;
  address: string;
  venueClubId: string;
  organizerType: OrganizerType;
  organizerName: string;
  format: string;
  category: string;
  billiardType: string;
  discipline: string;
  bracket: string;
  participantsCount: number;
};

class TournamentsService extends BaseService<TournamentModel> {
  createTournament(payload: TournamentCreatePayload): TournamentModel {
    return this.create(
      TournamentModel.create({
        id: `tour-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        status: "upcoming",
        ...payload,
      }),
    );
  }

  getTournamentViews(): TournamentView[] {
    return this.getAll().map((tournament) => ({
      id: tournament.id,
      statusLabel: this.getStatusLabel(tournament.status),
      startAtLabel: this.formatDateTime(tournament.startAt),
      name: tournament.name,
      country: tournament.country,
      city: tournament.city,
      bracket: this.getBracketLabel(tournament.bracket),
      organizerTypeLabel: this.getOrganizerTypeLabel(tournament.organizerType),
      organizerName: tournament.organizerName,
      participantsCount: tournament.participantsCount,
    }));
  }

  private getStatusLabel(status: TournamentStatus): TournamentStatusLabel {
    switch (status) {
      case "active":
        return "Идет";
      case "finished":
        return "Завершен";
      default:
        return "Скоро";
    }
  }

  private getOrganizerTypeLabel(organizerType: OrganizerType): string {
    return organizerType;
  }

  private getBracketLabel(bracket: string): string {
    if (bracket === "single_elimination") {
      return "Single Elimination";
    }

    return bracket
      .split("_")
      .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
      .join(" ");
  }

  private formatDateTime(value: Date): string {
    return new Intl.DateTimeFormat("ru-RU", {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(value);
  }
}

const tournamentsSeed = [
  TournamentModel.create({
    id: "tour-1",
    name: "Весенний Кубок по пулу-9",
    status: "active",
    startAt: new Date("2026-04-10T11:00:00+03:00"),
    endAt: new Date("2026-04-11T20:00:00+03:00"),
    description: "Ежегодный городской турнир по пулу-9.",
    country: "Россия",
    city: "Москва",
    address: "ул. Зеленая, 11",
    venueClubId: "club-1",
    organizerType: "Клуб",
    organizerName: "Billiard Lounge 1",
    format: "Индивидуальный",
    category: "Региональный",
    billiardType: "Пирамида",
    discipline: "Свободная пирамида",
    bracket: "single_elimination",
    participantsCount: 48,
  }),
  TournamentModel.create({
    id: "tour-2",
    name: "Чемпионат Сибири по снукеру",
    status: "upcoming",
    startAt: new Date("2026-04-20T10:30:00+07:00"),
    endAt: new Date("2026-04-22T19:00:00+07:00"),
    description: "Открытый чемпионат по снукеру для игроков СФО.",
    country: "Россия",
    city: "Новосибирск",
    address: "ул. Фрунзе, 88",
    venueClubId: "club-5",
    organizerType: "Федерация",
    organizerName: "Федерация бильярдного спорта СФО",
    format: "Индивидуальный",
    category: "Региональный",
    billiardType: "Пирамида",
    discipline: "Свободная пирамида",
    bracket: "single_elimination",
    participantsCount: 64,
  }),
  TournamentModel.create({
    id: "tour-3",
    name: "Кубок Минска по русскому бильярду",
    status: "finished",
    startAt: new Date("2026-03-28T09:00:00+03:00"),
    endAt: new Date("2026-03-29T18:00:00+03:00"),
    description: "Классический турнир по русскому бильярду.",
    country: "Беларусь",
    city: "Минск",
    address: "пр-т Победителей, 28",
    venueClubId: "club-2",
    organizerType: "Клуб",
    organizerName: "Royal Cue Club",
    format: "Индивидуальный",
    category: "Региональный",
    billiardType: "Пирамида",
    discipline: "Свободная пирамида",
    bracket: "single_elimination",
    participantsCount: 32,
  }),
  TournamentModel.create({
    id: "tour-4",
    name: "Open Baltic Pool Masters",
    status: "upcoming",
    startAt: new Date("2026-05-06T14:00:00+03:00"),
    endAt: new Date("2026-05-08T19:00:00+03:00"),
    description: "Межклубный турнир балтийского региона.",
    country: "Латвия",
    city: "Рига",
    address: "ул. Спорта, 6",
    venueClubId: "club-4",
    organizerType: "Федерация",
    organizerName: "Baltic Billiard Federation",
    format: "Индивидуальный",
    category: "Региональный",
    billiardType: "Пирамида",
    discipline: "Свободная пирамида",
    bracket: "single_elimination",
    participantsCount: 56,
  }),
  TournamentModel.create({
    id: "tour-5",
    name: "Городская лига Екатеринбурга",
    status: "active",
    startAt: new Date("2026-04-11T12:00:00+05:00"),
    endAt: new Date("2026-04-12T19:00:00+05:00"),
    description: "Этап городской лиги Екатеринбурга.",
    country: "Россия",
    city: "Екатеринбург",
    address: "ул. Малышева, 74",
    venueClubId: "club-3",
    organizerType: "Клуб",
    organizerName: "Ural Snooker Hall",
    format: "Индивидуальный",
    category: "Региональный",
    billiardType: "Пирамида",
    discipline: "Свободная пирамида",
    bracket: "single_elimination",
    participantsCount: 40,
  }),
];

export const tournamentsService = new TournamentsService(tournamentsSeed);
