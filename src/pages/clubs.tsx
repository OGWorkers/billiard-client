import { useEffect, useMemo, useState } from "react";
import Header from "@/ui/Header";
import ClubCard from "@/ui/ClubCard";
import SearchInput from "@/ui/SearchInput";

type Club = {
  id: number;
  name: string;
  city: string;
  address: string;
  tables: number;
  phone: string;
  img: string;
  manager: { fullName: string; photo: string };
  recentTournaments: { id: string; name: string; date: string; role: string }[];
};

type ApiPayload = {
  clubs: Club[];
};

export default function ClubsPage() {
  const [clubs, setClubs] = useState<Club[]>([]);
  const [nameQuery, setNameQuery] = useState("");
  const [cityQuery, setCityQuery] = useState("");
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
        setClubs(data.clubs);
      } catch (loadError) {
        setError(loadError instanceof Error ? loadError.message : "Не удалось загрузить клубы.");
      } finally {
        setIsLoading(false);
      }
    }

    void loadData();
  }, []);

  const filteredClubs = useMemo(() => {
    const nameNorm = nameQuery.trim().toLowerCase();
    const cityNorm = cityQuery.trim().toLowerCase();
    return clubs.filter((club) => {
      const byName = nameNorm ? club.name.toLowerCase().includes(nameNorm) : true;
      const byCity = cityNorm ? club.city.toLowerCase().includes(cityNorm) : true;
      return byName && byCity;
    });
  }, [clubs, nameQuery, cityQuery]);

  const pageSize = 40;
  const totalPages = Math.max(1, Math.ceil(filteredClubs.length / pageSize));
  const pageNumbers = useMemo(() => Array.from({ length: totalPages }, (_, idx) => idx + 1), [totalPages]);

  useEffect(() => {
    setPage(1);
  }, [nameQuery, cityQuery]);

  useEffect(() => {
    if (page > totalPages) {
      setPage(totalPages);
    }
  }, [page, totalPages]);

  const paginatedClubs = useMemo(() => {
    const start = (page - 1) * pageSize;
    return filteredClubs.slice(start, start + pageSize);
  }, [filteredClubs, page]);

  return (
    <>
      <Header />
      <main className="page-shell">
        <h1 className="page-title">Клубы</h1>
        <p className="page-subtitle">15 элитных клубов с комфортными залами и профессиональными столами.</p>
        {isLoading && <p className="status-text">Загрузка клубов...</p>}
        {error && <p className="status-text status-text--error">{error}</p>}

        <div className="rating-toolbar rating-toolbar--top">
          <div className="rating-toolbar__left rating-toolbar__left--clubs">
            <SearchInput
              value={nameQuery}
              onChange={setNameQuery}
              label="Поиск по названию клуба"
              placeholder="Название клуба..."
            />
            <SearchInput
              value={cityQuery}
              onChange={setCityQuery}
              label="Поиск по городу"
              placeholder="Город..."
            />
          </div>
          <div className="rating-toolbar__pages-col">
            <span className="rating-toolbar__pages-spacer" aria-hidden="true" />
            <nav className="rating-toolbar__pages" aria-label="Страницы списка клубов">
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

        <section className="clubs-grid">
          {paginatedClubs.map((club) => (
            <ClubCard key={club.id} club={club} />
          ))}
        </section>

        <div className="rating-toolbar rating-toolbar--bottom">
          <div className="rating-toolbar__left rating-toolbar__left--spacer" aria-hidden="true" />
          <div className="rating-toolbar__pages-col">
            <span className="rating-toolbar__pages-spacer" aria-hidden="true" />
            <nav className="rating-toolbar__pages" aria-label="Страницы списка клубов">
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
