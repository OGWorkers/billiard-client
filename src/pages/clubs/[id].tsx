import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/router";
import { useEffect, useMemo, useState } from "react";
import Header from "@/ui/Header";

type ClubTournament = {
  id: string;
  name: string;
  date: string;
  role: string;
};

type ClubManager = {
  fullName: string;
  photo: string;
};

type Club = {
  id: number;
  name: string;
  city: string;
  address: string;
  tables: number;
  phone: string;
  img: string;
  manager: ClubManager;
  recentTournaments: ClubTournament[];
};

type ApiPayload = {
  clubs: Club[];
};

function formatTournamentDate(iso: string) {
  try {
    const d = new Date(iso);
    return d.toLocaleDateString("ru-RU", { day: "numeric", month: "long", year: "numeric" });
  } catch {
    return iso;
  }
}

export default function ClubDetailPage() {
  const router = useRouter();
  const [clubs, setClubs] = useState<Club[]>([]);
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
        setError(loadError instanceof Error ? loadError.message : "Не удалось загрузить клуб.");
      } finally {
        setIsLoading(false);
      }
    }

    void loadData();
  }, []);

  const ready = router.isReady;
  const clubId = Number(router.query.id);
  const club = useMemo(() => {
    if (!ready || Number.isNaN(clubId)) {
      return undefined;
    }
    return clubs.find((item) => item.id === clubId);
  }, [clubs, clubId, ready]);

  const showLoading = !ready || isLoading;

  return (
    <>
      <Header />
      <main className="page-shell">
        <Link href="/clubs" className="club-page__back">
          ← К списку клубов
        </Link>

        {showLoading && <p className="status-text">Загрузка...</p>}
        {ready && !isLoading && error && <p className="status-text status-text--error">{error}</p>}
        {ready && !isLoading && !error && !club && <p className="status-text status-text--error">Клуб не найден.</p>}

        {club && (
          <div className="club-page">
            <div className="club-page__top">
              <section className="club-page__hero" aria-labelledby="club-page-title">
                <figure className="club-page__cover">
                  <Image
                    className="club-page__cover-img"
                    src={club.img}
                    alt={club.name}
                    width={640}
                    height={420}
                    sizes="(max-width: 720px) 100vw, 380px"
                    priority
                  />
                </figure>
                <div className="club-page__facts">
                  <h1 id="club-page-title" className="club-page__title">
                    {club.name}
                  </h1>
                  <p className="club-page__text">
                    <strong>Город:</strong> {club.city}
                  </p>
                  <p className="club-page__text">
                    <strong>Адрес:</strong> {club.address}
                  </p>
                  <p className="club-page__text">
                    <strong>Столов:</strong> {club.tables}
                  </p>
                  <a className="club-page__phone" href={`tel:${club.phone.replace(/\s+/g, "")}`}>
                    {club.phone}
                  </a>
                </div>
              </section>

              <section className="club-page__manager-block" aria-labelledby="club-manager-heading">
                <div className="club-page__manager-photo">
                  <Image
                    className="club-page__manager-img"
                    src={club.manager.photo}
                    alt={club.manager.fullName}
                    width={200}
                    height={200}
                  />
                </div>
                <div className="club-page__manager-text">
                  <p id="club-manager-heading" className="club-page__manager-label">
                    Руководитель клуба
                  </p>
                  <p className="club-page__manager-name">{club.manager.fullName}</p>
                </div>
              </section>
            </div>

            <section className="club-page__tournaments" aria-labelledby="club-tournaments-heading">
              <h2 id="club-tournaments-heading">Недавние турниры</h2>
              <p className="club-page__tournaments-intro">
                Турниры, в которых клуб принимал участие как организатор, площадка или участник.
              </p>
              <ul className="club-page__tournament-list">
                {club.recentTournaments.map((t) => (
                  <li key={t.id} className="club-page__tournament">
                    <div>
                      <p className="club-page__tournament-name">{t.name}</p>
                      <p className="club-page__tournament-meta">{formatTournamentDate(t.date)}</p>
                    </div>
                    <p className="club-page__tournament-role">{t.role}</p>
                  </li>
                ))}
              </ul>
            </section>
          </div>
        )}
      </main>
    </>
  );
}
