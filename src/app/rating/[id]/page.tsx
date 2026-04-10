"use client";

import Image from "next/image";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import DataTable, { type TableColumn } from "@/app/components/DataTable";
import InfoCard from "@/app/components/InfoCard";
import ProfileMetaList from "@/app/components/ProfileMetaList";
import "../rating.css";

type Discipline = "Снукер" | "Пирамида" | "Пул" | "Китайский бильярд";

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
  const params = useParams<{ id: string }>();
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

  const profileId = Number(params.id);
  const player = useMemo(() => profiles.find((item) => item.id === profileId), [profiles, profileId]);
  const profileMeta = player
    ? [
        { label: "Пол", value: genderLabels[player.gender] },
        { label: "Дисциплина в рейтинге", value: player.discipline },
        { label: "Возраст", value: `${player.age} лет (${player.birthYear} г.р.)` },
        { label: "Звание", value: player.rankTitle },
      ]
    : [];

  return (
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

              <ProfileMetaList items={profileMeta} className="player-profile__meta" />
            </aside>

            <div className="player-profile__ratings-col">
              <h2 className="player-profile__section-title">Рейтинги</h2>
              {player.gameRatings.map((group) => (
                <InfoCard key={group.game} className="player-profile__rating-card" title={group.game} subtitle={` — ${group.mode}`}>
                  <DataTable
                    rows={group.rows}
                    columns={ratingColumns}
                    getRowKey={(row) => row.system}
                    tableClassName="player-profile__table"
                  />
                </InfoCard>
              ))}
            </div>
          </div>

          <section className="player-profile__videos" aria-labelledby="player-videos-title">
            <h2 id="player-videos-title" className="player-profile__section-title">
              Видео
            </h2>
            <div className="player-profile__video-grid">
              {player.videos.map((video) => (
                <InfoCard key={video.title} className="player-profile__video-item">
                  <p className="player-profile__video-title">{video.title}</p>
                  <p className="player-profile__video-author">{video.author}</p>
                  <span className="player-profile__video-tag">видео</span>
                </InfoCard>
              ))}
            </div>
          </section>
        </section>
      )}
    </main>
  );
}

const ratingColumns: Array<TableColumn<RatingRow>> = [
  { key: "system", header: "Система", render: (row) => row.system },
  { key: "place", header: "Место", render: (row) => row.place },
  { key: "points", header: "Очки", render: (row) => row.points },
  { key: "matches", header: "Матчи", render: (row) => row.matches },
  { key: "wins", header: "Победы", render: (row) => row.wins },
  { key: "winRate", header: "% побед", render: (row) => row.winRate },
];
