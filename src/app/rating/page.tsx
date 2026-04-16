"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { BarChart2 } from "lucide-react";
import PlayerTable from "@/components/list/PlayerTable";
import PrimaryButton from "@/components/button/PrimaryButton";
import Input from "@/components/InputComponent";
import Pagination from "@/components/page/Pagination";
import AppBreadcrumbs from "@/components/AppBreadcrumbs";
import "@/styles/AppSectionBand.css";
import "./rating.css";
import { User } from "@/types/user";
import { ratingService } from "@/services/ratingService";

function matchesNameQuery(player: User, raw: string): boolean {
  const q = raw.trim().toLowerCase();
  if (!q) return true;
  const full = [player.lastName, player.firstName, player.middleName].filter(Boolean).join(" ").toLowerCase();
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
  if (n10 >= 2 && n10 <= 4) return { inRating: "игрока рейтинга", afterIz: "игроков" };
  return { inRating: "игроков рейтинга", afterIz: "игроков" };
}

function formatListRangeRu(start: number, end: number, total: number): string {
  if (total === 0) return "Показано 0 из 0 игроков";
  return `Показано ${start}–${end} из ${total} ${ruPlayerPhrases(total).afterIz}`;
}

export default function RatingPage() {
  const [players, setPlayers] = useState<User[]>([]);
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const pageSize = 30;

  const loadRating = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const data = await ratingService.getTop();
      setPlayers(data);
      setPage(1);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Ошибка загрузки");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadRating();
  }, [loadRating]);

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
  const playerPhrases = ruPlayerPhrases(playerCount);

  return (
    <main className="page-shell">
      <div className="page-shell__wrap max-w w-full rating-page__layout">
        <section className="app-section-band">
          <div className="app-section-band__bg" />
          <div className="app-section-band__container">
            <div className="rating-page__heading rating-page__header">
              <AppBreadcrumbs
                items={[
                  { label: "Главная", href: "/" },
                  { label: "Рейтинг" },
                ]}
                className="app-section-band__breadcrumbs"
                ariaLabel="Навигация по рейтингу"
              />
              <div className="rating-page__header-row">
                <div className="rating-page__header-main">
                  <div className="app-section-band__subtitle">
                    <BarChart2 size={18} />
                    Рейтинг игроков
                  </div>
                  <h1 className="rating-page__title">Рейтинг</h1>
                  <p className="rating-page__lead">
                    Список игроков по рейтинговым очкам на основе результатов матчей и турниров.
                  </p>
                </div>
                <div className="rating-page__refresh-slot">
                  <PrimaryButton
                    text="Обновить"
                    onClick={() => {
                      window.location.reload();
                    }}
                  />
                </div>
              </div>
              <div className="rating-page__meta">
                <span className="rating-page__meta-text rating-page__meta-text--muted">Сезон 2026–2027</span>
                <span className="rating-page__meta-sep" aria-hidden="true">
                  ·
                </span>
                <span
                  className="rating-page__meta-rating-stat"
                  aria-live="polite"
                  aria-label={
                    isLoading
                      ? "Загрузка числа игроков в рейтинге"
                      : `${playerCount} ${playerPhrases.inRating}`
                  }
                >
                  {isLoading ? (
                    <span className="rating-page__meta-text rating-page__meta-text--muted">…</span>
                  ) : (
                    <>
                      <span className="rating-page__meta-last-rank">{playerCount}</span>
                      <span className="rating-page__meta-text rating-page__meta-text--muted">
                        {" "}
                        {playerPhrases.inRating}
                      </span>
                    </>
                  )}
                </span>
                <span className="rating-page__meta-sep" aria-hidden="true">
                  ·
                </span>
                <span className="rating-page__meta-live">
                  <span className="rating-page__live-indicator" />
                  Актуально на момент загрузки
                </span>
              </div>
            </div>
          </div>
        </section>

        <div className="rating-page__stack">
          <div className="rating-page__intro rating-toolbar rating-toolbar--above-table">
            <div className="rating-toolbar__left">
              <Input
                variant="theme-search"
                value={query}
                onChange={setQuery}
                placeholder="Введите ФИО..."
              />
            </div>
          </div>

          <section className="card-surface rating-table-card" aria-label="Таблица рейтинга">
            {(isLoading || error) && (
              <div className="rating-table-card__status">
                {isLoading && <p className="status-text">Загрузка рейтинга...</p>}
                {error && <p className="status-text status-text--error">{error}</p>}
              </div>
            )}

            <div className="player-table-scroll">
              <PlayerTable players={pagedPlayers} offset={(page - 1) * pageSize} />
            </div>

            <footer className="rating-table-card__footer rating-page__table-footer">
              <p
                className="rating-page__meta-text rating-page__meta-text--muted rating-page__showing-range"
                aria-live="polite"
              >
                {formatListRangeRu(listRange.start, listRange.end, listRange.total)}
              </p>
              <div className="rating-page__table-footer-pagination">
                <Pagination
                  page={page}
                  totalPages={totalPages}
                  onPageChange={setPage}
                  ariaLabel="Страницы рейтинга снизу"
                />
              </div>
            </footer>
          </section>
        </div>
      </div>
    </main>
  );
}
