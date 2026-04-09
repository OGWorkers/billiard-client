import { useRouter } from "next/router";
import { useEffect, useMemo, useState } from "react";
import Header from "@/ui/Header";

type RatingRow = {
  system: string;
  place: number;
  points: number;
  matches: number;
  wins: number;
  winRate: string;
};

type GameRating = {
  game: string;
  mode: string;
  rows: RatingRow[];
};

type PlayerVideo = {
  title: string;
  author: string;
};

type PlayerProfile = {
  id: number;
  fullName: string;
  shortName: string;
  countryCode: string;
  country: string;
  city: string;
  age: number;
  birthYear: number;
  rankTitle: string;
  tournamentsCount: number;
  supportNotice: string;
  gameRatings: GameRating[];
  videos: PlayerVideo[];
};

type ApiPayload = {
  playerProfiles: PlayerProfile[];
};

export default function PlayerPage() {
  const router = useRouter();
  const [profiles, setProfiles] = useState<PlayerProfile[]>([]);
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
        setProfiles(data.playerProfiles);
      } catch (loadError) {
        setError(loadError instanceof Error ? loadError.message : "Не удалось загрузить страницу игрока.");
      } finally {
        setIsLoading(false);
      }
    }

    void loadData();
  }, []);

  const profileId = Number(router.query.id);
  const player = useMemo(() => profiles.find((item) => item.id === profileId), [profiles, profileId]);

  return (
    <>
      <Header />
      <main className="page-shell">
        {isLoading && <p className="status-text">Загрузка профиля...</p>}
        {error && <p className="status-text status-text--error">{error}</p>}
        {!isLoading && !error && !player && <p className="status-text status-text--error">Игрок не найден.</p>}

        {player && (
          <section className="player-profile">
            <header className="player-profile__hero">
              <h1 className="player-profile__name">{player.fullName}</h1>
              <h2 className="player-profile__subname">{player.shortName}</h2>
              <p className="player-profile__geo-code">{player.countryCode}</p>
              <p className="player-profile__geo">
                {player.country}, {player.city}
              </p>
              <div className="player-profile__facts">
                <p>
                  <strong>Возраст:</strong> {player.age} лет ({player.birthYear} г.р.)
                </p>
                <p>
                  <strong>Звание:</strong> {player.rankTitle}
                </p>
                <p>
                  <strong>Турниры:</strong> {player.tournamentsCount}
                </p>
              </div>
              <p className="player-profile__support">{player.supportNotice}</p>
            </header>

            <section className="player-profile__ratings">
              <h3>Рейтинги</h3>
              {player.gameRatings.map((group) => (
                <article key={group.game} className="player-profile__rating-card">
                  <h4>Рейтинг пользователя по игре {group.game}</h4>
                  <p className="player-profile__rating-meta">
                    {group.game} - {group.mode}
                  </p>
                  <table className="player-profile__table">
                    <thead>
                      <tr>
                        <th>Система</th>
                        <th>Место</th>
                        <th>Очки</th>
                        <th>Матчи</th>
                        <th>Победы</th>
                        <th>% побед</th>
                      </tr>
                    </thead>
                    <tbody>
                      {group.rows.map((row) => (
                        <tr key={row.system}>
                          <td>{row.system}</td>
                          <td>{row.place}</td>
                          <td>{row.points}</td>
                          <td>{row.matches}</td>
                          <td>{row.wins}</td>
                          <td>{row.winRate}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </article>
              ))}
            </section>

            <section className="player-profile__videos">
              <h3>Новое видео</h3>
              <div className="player-profile__video-list">
                {player.videos.map((video) => (
                  <article key={video.title} className="player-profile__video-item">
                    <p className="player-profile__video-title">{video.title}</p>
                    <p className="player-profile__video-author">{video.author}</p>
                    <span className="player-profile__video-tag">видео</span>
                  </article>
                ))}
              </div>
            </section>
          </section>
        )}
      </main>
    </>
  );
}
