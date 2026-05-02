"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { BarChart2 } from "lucide-react";
import PlayerTable from "@/components/list/PlayerTable";
import Pagination from "@/components/page/Pagination";
import "@/styles/layout/AppSectionBand.css";
import "./rating.css";
import { User } from "@/types/user";
import { ratingService } from "@/services/ratingService";
import AppSectionBandFresh from "@/components/layout/AppSectionBandFresh";
import { useUserAuth } from "@/hooks/useUserAuth";

const RATING_POLL_MS = 90_000;

function matchesNameQuery(player: User, raw: string): boolean {
  const q = raw.trim().toLowerCase();
  if (!q) return true;
  const full = [player.lastName, player.firstName, player.middleName]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
  const tokens = q.split(/\s+/).filter(Boolean);
  return tokens.every((t) => full.includes(t));
}

/** Склонения для подписи рейтинга и строки «Показано … из N …». */
function ruPlayerPhrases(count: number): { inRating: string; afterIz: string } {
  const n100 = count % 100;
  const n10 = count % 10;
  const teens = n100 >= 11 && n100 <= 19;
  if (teens) return { inRating: "игроков рейтинга", afterIz: "игроков" };
  if (n10 === 1) return { inRating: "игрок рейтинга", afterIz: "игрока" };
  if (n10 >= 2 && n10 <= 4)
    return { inRating: "игрока рейтинга", afterIz: "игроков" };
  return { inRating: "игроков рейтинга", afterIz: "игроков" };
}

function formatListRangeRu(start: number, end: number, total: number): string {
  if (total === 0) return "Показано 0 из 0 игроков";
  return `Показано ${start}–${end} из ${total} ${ruPlayerPhrases(total).afterIz}`;
}

type LoadRatingOptions = {
  /** Не показывать полный лоадер таблицы (фоновое обновление). */
  silent?: boolean;
  /** Сбросить пагинацию на страницу 1 (первый заход). */
  resetPage?: boolean;
};

export default function RatingPage() {
  const [players, setPlayers] = useState<User[]>([]);
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const { user, initialized } = useUserAuth();
  const loggedInPhaseRef = useRef<boolean | null>(null);

  const pageSize = 30;

  const loadRating = useCallback(async (options?: LoadRatingOptions) => {
    const silent = options?.silent === true;
    const resetPage = options?.resetPage === true;

    if (!silent) {
      setIsLoading(true);
      setError(null);
    }

    try {
      const data = await ratingService.getTop();
      setPlayers(data);
      if (resetPage) setPage(1);
    } catch (err) {
      if (!silent) {
        setError(err instanceof Error ? err.message : "Ошибка загрузки");
      }
    } finally {
      if (!silent) setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadRating({ resetPage: true });
  }, [loadRating]);

  useEffect(() => {
    const id = window.setInterval(() => {
      void loadRating({ silent: true });
    }, RATING_POLL_MS);
    return () => window.clearInterval(id);
  }, [loadRating]);

  useEffect(() => {
    const onVisibility = () => {
      if (document.visibilityState === "visible") {
        void loadRating({ silent: true });
      }
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, [loadRating]);

  /** После входа в аккаунт на странице — подтянуть актуальный топ с дельтами. */
  useEffect(() => {
    if (!initialized) return;
    const logged = Boolean(user);
    if (loggedInPhaseRef.current === null) {
      loggedInPhaseRef.current = logged;
      return;
    }
    if (loggedInPhaseRef.current === false && logged) {
      void loadRating({ silent: true });
    }
    loggedInPhaseRef.current = logged;
  }, [initialized, user, loadRating]);

  const filteredPlayers = useMemo(
    () => players.filter((p) => matchesNameQuery(p, query)),
    [players, query],
  );

  const totalPages = useMemo(
    () => Math.max(1, Math.ceil(filteredPlayers.length / pageSize)),
    [filteredPlayers.length, pageSize],
  );

  const pagedPlayers = useMemo(
    () => filteredPlayers.slice((page - 1) * pageSize, page * pageSize),
    [filteredPlayers, page, pageSize],
  );

  const listRange = useMemo(() => {
    const total = filteredPlayers.length;
    if (total === 0) return { start: 0, end: 0, total: 0 };
    const start = (page - 1) * pageSize + 1;
    const end = Math.min(page * pageSize, total);
    return { start, end, total };
  }, [filteredPlayers.length, page, pageSize]);

  useEffect(() => {
    setPage(1);
  }, [query]);

  useEffect(() => {
    if (page > totalPages) {
      setPage(totalPages);
    }
  }, [page, totalPages]);

  const playerCount = players.length;
  // Удалено: playerPhrases

  return (
    <main className="page-shell">
      <div className="page-shell__wrap max-w w-full">
        <AppSectionBandFresh
          greenTitle="Рейтинг игроков"
          title="Рейтинг"
          icon={BarChart2}
          type="rating"
          playersCount={playerCount}
          searchValue={query}
          onSearchChange={setQuery}
          onRatingRefresh={async () => {
            await loadRating();
          }}
        />

        <div className="rating-page__stack">
          <section
            className="card-surface rating-table-card"
            aria-label="Таблица рейтинга"
          >
            {error && (
              <div className="rating-table-card__status">
                <p className="status-text status-text--error">{error}</p>
              </div>
            )}

            <div className="player-table-scroll">
              <PlayerTable
                players={pagedPlayers}
                offset={(page - 1) * pageSize}
                loading={isLoading && !error}
              />
            </div>

            <section className="rating-table-card__controls rating-page__table-controls">
              <p
                className="rating-page__meta-text rating-page__meta-text--muted rating-page__showing-range"
                aria-live="polite"
              >
                {formatListRangeRu(
                  listRange.start,
                  listRange.end,
                  listRange.total,
                )}
              </p>
              <div className="rating-page__table-controls-pagination">
                <Pagination
                  page={page}
                  totalPages={totalPages}
                  onPageChange={setPage}
                  ariaLabel="Страницы рейтинга снизу"
                />
              </div>
            </section>
          </section>
        </div>
      </div>
    </main>
  );
}