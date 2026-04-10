import { BRACKET_TYPE_LABELS } from "@/lib/tournaments/tournament-form-options";
import { getStatusLabel, getTournamentStatus } from "@/lib/tournaments/tournament-status";
import type { Tournament } from "@/types/tournaments";

import "./tournament-card.css";

type TournamentCardProps = {
  tournament: Tournament;
};

const formatDateRange = (startDate: string, endDate: string): string => {
  const format = new Intl.DateTimeFormat("ru-RU", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });

  return `${format.format(new Date(startDate))} - ${format.format(new Date(endDate))}`;
};

const formatPrize = (prizeKzt: number): string =>
  new Intl.NumberFormat("ru-RU").format(prizeKzt);

export function TournamentCard({ tournament }: TournamentCardProps) {
  const status = getTournamentStatus(tournament.startDate, tournament.endDate);
  const actionLabel =
    status === "upcoming" ? "Записаться" : "Смотреть сетку";

  return (
    <article className="tournament-card">
      <div className="tournament-card__head">
        <h3 className="tournament-card__title">{tournament.title}</h3>
        <span
          className={`tournament-card__status tournament-card__status_${status}`}
        >
          {getStatusLabel(status)}
        </span>
      </div>

      <div className="tournament-card__meta">
        <p className="tournament-card__meta-row">
          <span className="tournament-card__label">Дата</span>
          <span className="tournament-card__value">
            {formatDateRange(tournament.startDate, tournament.endDate)}
          </span>
        </p>
        <p className="tournament-card__meta-row">
          <span className="tournament-card__label">Город</span>
          <span className="tournament-card__value">{tournament.city}</span>
        </p>
        <p className="tournament-card__meta-row">
          <span className="tournament-card__label">Клуб</span>
          <span className="tournament-card__value">{tournament.club}</span>
        </p>
        <p className="tournament-card__meta-row">
          <span className="tournament-card__label">Сетка</span>
          <span className="tournament-card__value">
            {BRACKET_TYPE_LABELS[tournament.bracketType]}
          </span>
        </p>
        <p className="tournament-card__meta-row">
          <span className="tournament-card__label">Игроков</span>
          <span className="tournament-card__value">
            {tournament.playersCount}
          </span>
        </p>
        <p className="tournament-card__meta-row">
          <span className="tournament-card__label">Призовой фонд</span>
          <span className="tournament-card__value">
            {formatPrize(tournament.prizeKzt)} тг
          </span>
        </p>
      </div>

      <button type="button" className="tournament-card__button">
        {actionLabel}
      </button>
    </article>
  );
}
