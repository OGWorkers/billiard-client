"use client";

import { useEffect, useMemo, useState } from "react";
import PlayerTable from "../../components/list/PlayerTable";
import Input from "@/components/InputComponent";
import Pagination from "@/components/page/Pagination";
import "./rating.css";
import "../tournaments/tournaments.css";
import { User } from "@/types/user";
import { userService } from "@/services/userService";
import { ratingService } from "@/services/ratingService";

function matchesNameQuery(player: User, raw: string): boolean {
  const q = raw.trim().toLowerCase();
  if (!q) return true;
  const full = [player.lastName, player.firstName, player.middleName].filter(Boolean).join(" ").toLowerCase();
  const tokens = q.split(/\s+/).filter(Boolean);
  return tokens.every((t) => full.includes(t));
}

export default function RatingPage() {
  const [players, setPlayers] = useState<User[]>([]);
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const pageSize = 40;

  useEffect(() => {
    let cancelled = false;

    const loadData = async () => {
      setIsLoading(true);
      setError(null);

      try {
        const data = await ratingService.getTop();

        if (cancelled) return;

        setPlayers(data);
        setPage(1);
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Ошибка загрузки");
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    };

    loadData();

    return () => {
      cancelled = true;
    };
  }, []);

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

  useEffect(() => {
    setPage(1);
  }, [query]);

  useEffect(() => {
    if (page > totalPages) {
      setPage(totalPages);
    }
  }, [page, totalPages]);

  return (
    <>
      <main className="page-shell">
        <div className="page-shell__wrap max-w w-full">
          <section className="tournaments">
            <div className="tournaments-header">
              <h1 className="tournaments-title">Рейтинг</h1>
            </div>

            {isLoading && <p className="status-text">Загрузка рейтинга...</p>}
            {error && <p className="status-text status-text--error">{error}</p>}

            <div className="rating-toolbar rating-toolbar--top">
              <div className="rating-toolbar__left">
                <Input
                  variant="theme-search"
                  value={query}
                  onChange={setQuery}
                  label="Поиск игрока по ФИО"
                  placeholder="Введите ФИО..."
                />
              </div>
              <div className="rating-toolbar__pages-col">
                <span className="rating-toolbar__pages-spacer" aria-hidden="true" />
                <Pagination page={page} totalPages={totalPages} onPageChange={setPage} ariaLabel="Страницы рейтинга сверху" />
              </div>
            </div>

            <PlayerTable players={pagedPlayers} offset={(page - 1) * pageSize} />

            <div className="rating-toolbar rating-toolbar--bottom">
              <div className="rating-toolbar__left rating-toolbar__left--spacer" aria-hidden="true" />
              <div className="rating-toolbar__pages-col">
                <span className="rating-toolbar__pages-spacer" aria-hidden="true" />
                <Pagination page={page} totalPages={totalPages} onPageChange={setPage} ariaLabel="Страницы рейтинга снизу" />
              </div>
            </div>
          </section>
        </div>
      </main>
    </>
  );
}