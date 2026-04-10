import { useEffect, useMemo, useState } from "react";
import Header from "@/ui/Header";
import PlayerCard from "@/ui/PlayerCard";
import PlayerTable from "@/ui/PlayerTable";
import SearchInput from "@/ui/SearchInput";
import GenderFilter from "@/ui/GenderFilter";
import DisciplineFilter, { type Discipline } from "@/ui/DisciplineFilter";

type Rating = {
  id: number;
  player: string;
  avatar: string;
  location: string;
  score: number;
  title: string;
  wins: number;
  matches: number;
  winRate: string;
  change: "up" | "down" | "same";
  gender: "male" | "female";
  discipline: Discipline;
};

type ApiPayload = {
  ratingPage: {
    page: number;
    pageSize: number;
    total: number;
    totalPages: number;
    podiumOrder: Array<{ player: Rating; rank: number }>;
    ratings: Rating[];
  };
};

/** Интервал опроса /api/data (мс). 0 — только первая загрузка. Задаётся в .env: NEXT_PUBLIC_RATING_POLL_MS */
const RATING_POLL_MS =
  typeof process.env.NEXT_PUBLIC_RATING_POLL_MS === "string"
    ? Number(process.env.NEXT_PUBLIC_RATING_POLL_MS)
    : process.env.NODE_ENV === "development"
      ? 4000
      : 15000;

export default function RatingPage() {
  const [players, setPlayers] = useState<Rating[]>([]);
  const [query, setQuery] = useState("");
  const [gender, setGender] = useState<"male" | "female">("male");
  const [discipline, setDiscipline] = useState<Discipline>("Снукер");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [podiumOrder, setPodiumOrder] = useState<Array<{ player: Rating; rank: number }>>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const pageSize = 40;
  const requestUrl = useMemo(() => {
    const params = new URLSearchParams();
    params.set("q", query);
    params.set("gender", gender);
    params.set("discipline", discipline);
    params.set("page", String(page));
    params.set("pageSize", String(pageSize));
    params.set("t", String(Date.now()));
    return `/api/data?${params.toString()}`;
  }, [query, gender, discipline, page]);

  useEffect(() => {
    let cancelled = false;

    async function loadData(silent: boolean) {
      if (!silent) {
        setIsLoading(true);
        setError(null);
      }

      try {
        const response = await fetch(requestUrl, { cache: "no-store" });
        if (!response.ok) {
          throw new Error(`API error: ${response.status}`);
        }

        const data: ApiPayload = await response.json();
        if (!cancelled) {
          setPlayers(data.ratingPage.ratings);
          setTotalPages(data.ratingPage.totalPages);
          setPodiumOrder(data.ratingPage.podiumOrder);
          setPage(data.ratingPage.page);
          if (!silent) {
            setError(null);
          }
        }
      } catch (loadError) {
        if (!cancelled && !silent) {
          setError(loadError instanceof Error ? loadError.message : "Не удалось загрузить рейтинг.");
        }
      } finally {
        if (!cancelled && !silent) {
          setIsLoading(false);
        }
      }
    }

    void loadData(false);

    if (!RATING_POLL_MS || Number.isNaN(RATING_POLL_MS) || RATING_POLL_MS < 0) {
      return () => {
        cancelled = true;
      };
    }

    const timer = window.setInterval(() => void loadData(true), RATING_POLL_MS);
    return () => {
      cancelled = true;
      window.clearInterval(timer);
    };
  }, [requestUrl]);

  const pageNumbers = useMemo(() => Array.from({ length: totalPages }, (_, idx) => idx + 1), [totalPages]);

  useEffect(() => {
    setPage(1);
  }, [query, gender, discipline]);

  useEffect(() => {
    if (page > totalPages) {
      setPage(totalPages);
    }
  }, [page, totalPages]);

  return (
    <>
      <Header />
      <main className="page-shell">
        <h1 className="page-title">Рейтинг</h1>
        <p className="page-subtitle">Текущая статистика игроков, динамика рейтинга и результаты матчей.</p>
        {isLoading && <p className="status-text">Загрузка рейтинга...</p>}
        {error && <p className="status-text status-text--error">{error}</p>}

        <section className="rating-top3">
          {podiumOrder.map(({ player, rank }) => (
            <PlayerCard key={player.id} player={player} rank={rank} />
          ))}
        </section>

        <div className="rating-toolbar rating-toolbar--top">
          <div className="rating-toolbar__left">
            <SearchInput value={query} onChange={setQuery} />
            <GenderFilter value={gender} onChange={setGender} />
            <DisciplineFilter value={discipline} onChange={setDiscipline} />
          </div>
          <div className="rating-toolbar__pages-col">
            <span className="rating-toolbar__pages-spacer" aria-hidden="true" />
            <nav className="rating-toolbar__pages" aria-label="Страницы рейтинга">
              {pageNumbers.map((num) => (
                <button
                  key={`top-${num}`}
                  type="button"
                  className={num === page ? "rating-pagination__page rating-pagination__page--active" : "rating-pagination__page"}
                  onClick={() => setPage(num)}
                >
                  {num}
                </button>
              ))}
            </nav>
          </div>
        </div>

        <PlayerTable players={players} offset={(page - 1) * pageSize} />

        <div className="rating-toolbar rating-toolbar--bottom">
          <div className="rating-toolbar__left rating-toolbar__left--spacer" aria-hidden="true" />
          <div className="rating-toolbar__pages-col">
            <span className="rating-toolbar__pages-spacer" aria-hidden="true" />
            <nav className="rating-toolbar__pages" aria-label="Страницы рейтинга">
              {pageNumbers.map((num) => (
                <button
                  key={`bottom-${num}`}
                  type="button"
                  className={num === page ? "rating-pagination__page rating-pagination__page--active" : "rating-pagination__page"}
                  onClick={() => setPage(num)}
                >
                  {num}
                </button>
              ))}
            </nav>
          </div>
        </div>
      </main>
    </>
  );
}
