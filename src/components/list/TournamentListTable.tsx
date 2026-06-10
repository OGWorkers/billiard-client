import Link from "next/link";
import { CalendarDays, Users } from "lucide-react";
import type { ReactNode } from "react";
import LoadingSkeleton from "@/components/feedback/LoadingSkeleton";
import AppImage from "@/components/media/AppImage";
import TournamentCoverPlaceholder from "@/components/tournament/TournamentCoverPlaceholder";
import { toApiAssetUrl } from "@/lib/apiAsset";

import type { TournamentListItem } from "@/types/tournament";
import { tournamentStatusLabel } from "@/utils/tournamentStatus";

import "@/styles/tables/TournamentListTable.css";

type TournamentListTableProps = {
  tournaments: TournamentListItem[];
  title?: string;
  controls?: ReactNode;
  totalLabel?: string;
  /** Общее число записей с сервера (для пагинации). */
  totalCount?: number;
  /** Данные уже отсортированы на сервере (startDate desc). */
  serverSorted?: boolean;
  loading?: boolean;
  /** Пагинация или другой футер внутри карточки списка. */
  footer?: ReactNode;
};

export default function TournamentListTable({
  tournaments,
  title,
  controls,
  totalLabel = "Принято участий",
  totalCount,
  serverSorted = false,
  loading = false,
  footer,
}: TournamentListTableProps) {
  const displayTournaments = serverSorted
    ? tournaments
    : [...tournaments].sort((left, right) => {
        const leftDate = Date.parse(left.startDate);
        const rightDate = Date.parse(right.startDate);

        if (Number.isNaN(leftDate) || Number.isNaN(rightDate)) return 0;
        return rightDate - leftDate;
      });

  const displayTotal = totalCount ?? displayTournaments.length;

  return (
    <div className="tournament-list-table">
      <div className="tournament-list-table__head">
        <h3 className="tournament-list-table__heading">{title}</h3>
        <span className="tournament-list-table__total">{totalLabel}: {displayTotal}</span>
      </div>
      {controls ? <div className="tournament-list-table__controls">{controls}</div> : null}

      {loading ? (
        <LoadingSkeleton lines={3} />
      ) : (
        displayTournaments.map((tournament) => {
        const statusClass = `tournament-list-table__status tournament-list-table__status--${tournament.status.toLowerCase()}`;
        const coverSrc = toApiAssetUrl(tournament.coverUrl?.trim());
        return (
          <Link
            key={tournament.id}
            href={`/tournaments/${tournament.slug || tournament.id}`}
            className="tournament-list-table__row"
            aria-label={`Открыть турнир ${tournament.title}`}
          >
            <div className="tournament-list-table__icon-wrap" aria-hidden>
              {coverSrc ? (
                <>
                  <AppImage
                    src={coverSrc}
                    alt=""
                    fill
                    sizes="42px"
                    className="tournament-list-table__icon-image"
                    unoptimized
                  />
                  <div className="tournament-list-table__icon-overlay" aria-hidden />
                </>
              ) : (
                <TournamentCoverPlaceholder variant="list" className="tournament-list-table__icon-placeholder" />
              )}
            </div>

            <div className="tournament-list-table__content">
              <p className="tournament-list-table__title">{tournament.title}</p>
              <div className="tournament-list-table__meta">
                <span className="tournament-list-table__meta-item">
                  <CalendarDays size={14} />
                  {formatDateRange(tournament.startDate, tournament.endDate)}
                </span>
                <span className="tournament-list-table__meta-item">
                  <Users size={14} />
                  {tournament.participantsCount} игроков
                </span>
              </div>
            </div>

            <span className={statusClass}>{tournamentStatusLabel(tournament.status)}</span>
          </Link>
        );
        })
      )}

      {footer ? <div className="tournament-list-table__footer">{footer}</div> : null}
    </div>
  );
}

function formatDateRange(startDate: string, endDate?: string): string {
  const start = new Date(startDate);
  if (Number.isNaN(start.getTime())) return "Дата не указана";

  const startDay = start.getDate();
  const end = endDate ? new Date(endDate) : null;
  const isValidEnd = end != null && !Number.isNaN(end.getTime());

  if (!isValidEnd) {
    return start.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  }

  if (
    end.getFullYear() === start.getFullYear() &&
    end.getMonth() === start.getMonth() &&
    end.getDate() !== start.getDate()
  ) {
    return `${start.toLocaleDateString("en-US", { month: "short" })} ${startDay}-${end.getDate()}, ${start.getFullYear()}`;
  }

  return `${start.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  })} - ${end.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  })}`;
}