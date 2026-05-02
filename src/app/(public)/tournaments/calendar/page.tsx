"use client";

import "../tournaments.css";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";

import AppSectionBandFresh from "@/components/layout/AppSectionBandFresh";
import DataTable, { type TableColumn } from "@/components/list/DataTable";
import AppImage from "@/components/media/AppImage";
import LoadingSkeleton from "@/components/feedback/LoadingSkeleton";
import TournamentCoverPlaceholder from "@/components/tournament/TournamentCoverPlaceholder";
import { tournamentService } from "@/services/tournamentsService";
import type { TournamentListItem } from "@/types/tournament";
import { toApiAssetUrl } from "@/lib/apiAsset";

import { CalendarDays } from "lucide-react";

import "@/styles/tournaments/CalendarPlanTable.css";

const PLAN_YEAR = new Date().getFullYear();

const dateFmt = new Intl.DateTimeFormat("ru-RU", { dateStyle: "medium" });

function formatPlanDates(startIso: string, endIso: string): string {
  if (!startIso || startIso.startsWith("0001-01-01")) return "—";
  const start = new Date(startIso);
  const startLabel = dateFmt.format(start);
  if (!endIso || endIso.startsWith("0001-01-01")) return startLabel;
  const end = new Date(endIso);
  const sameDay =
    start.getFullYear() === end.getFullYear() &&
    start.getMonth() === end.getMonth() &&
    start.getDate() === end.getDate();
  if (sameDay) return startLabel;
  return `${startLabel} — ${dateFmt.format(end)}`;
}

function isTournamentInYear(t: TournamentListItem, year: number): boolean {
  if (!t.startDate || t.startDate.startsWith("0001-01-01")) return false;
  return new Date(t.startDate).getFullYear() === year;
}

export default function TournamentCalendarPlanPage() {
  const router = useRouter();
  const [rows, setRows] = useState<TournamentListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const all = await tournamentService.getAll();
      const filtered = all
        .filter((t) => isTournamentInYear(t, PLAN_YEAR))
        .sort(
          (a, b) =>
            new Date(b.startDate).getTime() - new Date(a.startDate).getTime(),
        );
      setRows(filtered);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Ошибка загрузки");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const columns: Array<TableColumn<TournamentListItem>> = useMemo(
    () => [
      {
        key: "num",
        header: "№",
        render: (_row, index) => (
          <span className="player-table__rank-badge player-table__rank-badge--muted">
            {index + 1}
          </span>
        ),
      },
      {
        key: "title",
        header: "Название",
        render: (t) => {
          const src = toApiAssetUrl(t.coverUrl);
          return (
            <div className="player-table__user calendar-plan-table__title-row">
              <div className="calendar-plan-table__cover-circle">
                {src ? (
                  <AppImage
                    src={src}
                    alt=""
                    fill
                    sizes="44px"
                    className="object-cover"
                    unoptimized
                  />
                ) : (
                  <TournamentCoverPlaceholder variant="card" />
                )}
              </div>
              <span className="player-table__link">{t.title}</span>
            </div>
          );
        },
      },
      {
        key: "city",
        header: "Город",
        render: (t) => (
          <span className="calendar-plan-table__city">{t.club?.city ?? "—"}</span>
        ),
      },
      {
        key: "country",
        header: "Страна",
        render: (t) => (
          <span className="calendar-plan-table__country">
            {t.club?.country ?? "—"}
          </span>
        ),
      },
      {
        key: "dates",
        header: "Дата проведения",
        className: "calendar-plan-table__date",
        render: (t) => formatPlanDates(t.startDate, t.endDate),
      },
    ],
    [],
  );

  return (
    <main className="page-shell">
      <div className="page-shell__wrap max-w w-full">
        <AppSectionBandFresh
          greenTitle="Мероприятия"
          title={`Календарный план ${PLAN_YEAR}`}
          type="tournaments"
          icon={CalendarDays}
          filters={false}
          tournamentsCount={rows.length}
          manager={true}
          hideSearch
        />

        <section className="tournaments">
          <div className="tournaments-board">
            <div className="tournaments-board__main">
              {loading ? (
                <LoadingSkeleton lines={6} />
              ) : error ? (
                <p className="tournaments-board__empty">
                  <strong>Ошибка загрузки.</strong>
                  <br />
                  {error}
                </p>
              ) : rows.length === 0 ? (
                <p className="tournaments-board__empty">
                  <strong>Нет турниров в календарном плане на {PLAN_YEAR} год.</strong>
                  <br />
                  Турниры с датой начала в этом году появятся в таблице автоматически.
                </p>
              ) : (
                <div className="calendar-plan-page__stack">
                  <section
                    className="card-surface rating-table-card calendar-plan-card"
                    aria-label={`Календарный план турниров на ${PLAN_YEAR} год`}
                  >
                    <div className="player-table-scroll">
                      <div className="player-table__root">
                        <DataTable
                          tableClassName="player-table calendar-plan-table"
                          rowClassName="player-table__row"
                          columns={columns}
                          rows={rows}
                          getRowKey={(t) => t.id}
                          onRowClick={(t) => router.push(`/tournaments/${t.slug || t.id}`)}
                          rowAriaLabel={(t) => `Открыть турнир ${t.title}`}
                        />
                      </div>
                    </div>
                  </section>
                </div>
              )}
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
