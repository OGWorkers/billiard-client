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
const RATING_PAGE_SIZE = 40;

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
};

export default function RatingPage() {
  const [players, setPlayers] = useState<User[]>([]);
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [serverOffset, setServerOffset] = useState(0);

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const { user, initialized } = useUserAuth();
  const loggedInPhaseRef = useRef<boolean | null>(null);

  const pageSize = RATING_PAGE_SIZE;

  const loadRating = useCallback(async (options?: LoadRatingOptions) => {
    const silent = options?.silent === true;
    const offset = (page - 1) * pageSize;

    if (!silent) {
      setIsLoading(true);
      setError(null);
    }

    try {
      const data = await ratingService.getTopPage({
        limit: pageSize,
        offset,
        query,
      });
      setPlayers(data.players);
      setTotalCount(data.totalCount);
      setServerOffset(data.offset);
    } catch (err) {
      if (!silent) {
        setError(err instanceof Error ? err.message : "Ошибка загрузки");
      }
    } finally {
      if (!silent) setIsLoading(false);
    }
  }, [page, pageSize, query]);

  useEffect(() => {
    void loadRating();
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

  const totalPages = useMemo(
    () => Math.max(1, Math.ceil(totalCount / pageSize)),
    [totalCount, pageSize],
  );

  const listRange = useMemo(() => {
    const total = totalCount;
    if (total === 0) return { start: 0, end: 0, total: 0 };
    const start = serverOffset + 1;
    const end = Math.min(serverOffset + players.length, total);
    return { start, end, total };
  }, [players.length, serverOffset, totalCount]);

  useEffect(() => {
    if (page > totalPages) {
      setPage(totalPages);
    }
  }, [page, totalPages]);

  const playerCount = totalCount;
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
          onSearchChange={(nextQuery) => {
            setQuery(nextQuery);
            setPage(1);
          }}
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
                players={players}
                offset={serverOffset}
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