import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/router";
import { useEffect, useMemo, useState } from "react";
import Header from "@/ui/Header";
import type { Discipline } from "@/ui/DisciplineFilter";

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
  avatar: string;
  countryCode: string;
  country: string;
  city: string;
  age: number;
  birthYear: number;
  rankTitle: string;
  gender: "male" | "female";
  discipline: Discipline;
  gameRatings: GameRating[];
  videos: PlayerVideo[];
};

type ApiPayload = {
  playerProfiles: PlayerProfile[];
};

const genderLabels: Record<PlayerProfile["gender"], string> = {
  male: "Мужской",
  female: "Женский",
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
        <Link href="/rating" className="club-page__back">
          ← К рейтингу
        </Link>

        {isLoading && <p className="status-text">Загрузка профиля...</p>}
        {error && <p className="status-text status-text--error">{error}</p>}
        {!isLoading && !error && !player && <p className="status-text status-text--error">Игрок не найден.</p>}

        {player && (
          <section className="player-profile">
            <div className="player-profile__layout">
              <aside className="player-profile__player">
                <div className="player-profile__avatar-wrap">
                  <Image
                    className="player-profile__avatar"
                    src={player.avatar}
                    alt={player.fullName}
                    width={140}
                    height={140}
                    sizes="140px"
                    priority
                  />
                </div>
                <h1 className="player-profile__name">{player.fullName}</h1>
                <p className="player-profile__geo">
                  <span className="player-profile__geo-code">{player.countryCode}</span>
                  {" · "}
                  {player.country}, {player.city}
                </p>

                <dl className="player-profile__meta">
                  <div className="player-profile__meta-row">
                    <dt>Пол</dt>
                    <dd>{genderLabels[player.gender]}</dd>
                  </div>
                  <div className="player-profile__meta-row">
                    <dt>Дисциплина в рейтинге</dt>
                    <dd>{player.discipline}</dd>
                  </div>
                  <div className="player-profile__meta-row">
                    <dt>Возраст</dt>
                    <dd>
                      {player.age} лет ({player.birthYear} г.р.)
                    </dd>
                  </div>
                  <div className="player-profile__meta-row">
                    <dt>Звание</dt>
                    <dd>{player.rankTitle}</dd>
                  </div>
                </dl>
              </aside>

              <div className="player-profile__ratings-col">
                <h2 className="player-profile__section-title">Рейтинги</h2>
                {player.gameRatings.map((group) => (
                  <article key={group.game} className="player-profile__rating-card">
                    <h3 className="player-profile__rating-heading">
                      {group.game}
                      <span className="player-profile__rating-mode"> — {group.mode}</span>
                    </h3>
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
              </div>
            </div>

            <section className="player-profile__videos" aria-labelledby="player-videos-title">
              <h2 id="player-videos-title" className="player-profile__section-title">
                Видео
              </h2>
              <div className="player-profile__video-grid">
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
