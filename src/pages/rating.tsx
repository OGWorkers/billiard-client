import { useEffect, useMemo, useState } from "react";
import Header from "@/ui/Header";
import PlayerCard from "@/ui/PlayerCard";
import PlayerTable from "@/ui/PlayerTable";
import SearchInput from "@/ui/SearchInput";
import GenderFilter from "@/ui/GenderFilter";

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
};

type ApiPayload = {
  ratings: Rating[];
};

export default function RatingPage() {
  const [players, setPlayers] = useState<Rating[]>([]);
  const [query, setQuery] = useState("");
  const [gender, setGender] = useState<"male" | "female">("male");
  const [page, setPage] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadData() {
      try {
        const response = await fetch("/api/data");
        if (!response.ok) {
          throw new Error(`API error: ${response.status}`);
        }

        const data: ApiPayload = await response.json();
        setPlayers(data.ratings);
      } catch (loadError) {
        setError(loadError instanceof Error ? loadError.message : "Не удалось загрузить рейтинг.");
      } finally {
        setIsLoading(false);
      }
    }

    void loadData();
  }, []);

  const filteredPlayers = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return players.filter((item) => {
      const byGender = item.gender === gender;
      const byName = normalized ? item.player.toLowerCase().includes(normalized) : true;
      return byGender && byName;
    });
  }, [players, query, gender]);

  const pageSize = 40;
  const totalPages = Math.max(1, Math.ceil(filteredPlayers.length / pageSize));
  const pageNumbers = useMemo(() => Array.from({ length: totalPages }, (_, idx) => idx + 1), [totalPages]);

  useEffect(() => {
    setPage(1);
  }, [query, gender]);

  useEffect(() => {
    if (page > totalPages) {
      setPage(totalPages);
    }
  }, [page, totalPages]);

  const paginatedPlayers = useMemo(() => {
    const start = (page - 1) * pageSize;
    return filteredPlayers.slice(start, start + pageSize);
  }, [filteredPlayers, page]);

  const topThree = useMemo(() => [...players].sort((a, b) => b.score - a.score).slice(0, 3), [players]);
  const podiumOrder = useMemo(() => {
    if (topThree.length < 3) {
      return topThree.map((player, index) => ({ player, rank: index + 1 }));
    }

    return [
      { player: topThree[1], rank: 2 },
      { player: topThree[0], rank: 1 },
      { player: topThree[2], rank: 3 },
    ];
  }, [topThree]);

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

        <PlayerTable players={paginatedPlayers} offset={(page - 1) * pageSize} />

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
