"use client";

import Image from "next/image";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import DataTable, { type TableColumn } from "@/components/DataTable";
import InfoCard from "@/components/InfoCard";
import ProfileMetaList from "@/components/ProfileMetaList";
import { userService } from "@/services/userService";
import type { User } from "@/types/user";
import "../rating.css";

type RatingRow = {
  system: string;
  points: number;
  matches: string;
  wins: string;
  winRate: string;
};

function formatFullName(u: User): string {
  return [u.lastName, u.firstName, u.middleName].filter(Boolean).join(" ");
}

function formatGender(g: string): string {
  const key = g.trim().toLowerCase();
  if (key === "male" || key === "m" || key === "мужской") return "Мужской";
  if (key === "female" || key === "f" || key === "женский") return "Женский";
  return g;
}

export default function PlayerPage() {
  const params = useParams<{ id: string }>();
  const profileId = params.id != null ? Number(params.id) : NaN;

  const [player, setPlayer] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      if (!Number.isFinite(profileId)) {
        setIsLoading(false);
        setPlayer(null);
        setError(null);
        return;
      }

      setIsLoading(true);
      setError(null);

      try {
        const data = await userService.getAll();
        if (cancelled) return;

        const sorted = [...data].sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0));
        const found = sorted.find((u) => u.id === profileId);
        setPlayer(found ?? null);
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Ошибка загрузки");
          setPlayer(null);
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    };

    void load();

    return () => {
      cancelled = true;
    };
  }, [profileId]);

  const profileMeta = useMemo(() => {
    if (!player) return [];
    return [
      { label: "Пол", value: formatGender(player.gender) },
      { label: "Город", value: player.city || "—" },
      { label: "Рейтинг (очки)", value: String(player.rating ?? "—") },
    ];
  }, [player]);

  const ratingRows: RatingRow[] = useMemo(() => {
    if (!player) return [];
    return [
      {
        system: "Общий рейтинг",
        points: player.rating ?? 0,
        matches: "—",
        wins: "—",
        winRate: "—",
      },
    ];
  }, [player]);

  const avatarSrc = player
    ? `https://picsum.photos/seed/avatar-${player.id + 1}/800/800`
    : "";

  return (
    <main className="page-shell">
      <Link href="/rating" className="club-page__back">
        ← К рейтингу
      </Link>

      {isLoading && <p className="status-text">Загрузка профиля...</p>}
      {error && <p className="status-text status-text--error">{error}</p>}
      {!isLoading && !error && !player && (
        <p className="status-text status-text--error">Игрок не найден.</p>
      )}

      {player && (
        <section className="player-profile">
          <div className="player-profile__layout">
            <div className="player-profile__ratings-col">
              <h2 className="player-profile__section-title">Рейтинги</h2>
              <InfoCard className="player-profile__rating-card" title="Сводка" subtitle=" — общий рейтинг">
                <DataTable
                  rows={ratingRows}
                  columns={ratingColumns}
                  getRowKey={(row) => row.system}
                  tableClassName="player-profile__table"
                />
              </InfoCard>
            </div>

            <aside className="player-profile__player">
              <div className="player-profile__avatar-wrap">
                <Image
                  className="player-profile__avatar"
                  src={avatarSrc}
                  alt={formatFullName(player)}
                  fill
                  sizes="(max-width: 960px) 100vw, min(320px, 100vw)"
                  priority
                />
              </div>
              <h1 className="player-profile__name">{formatFullName(player)}</h1>

              <ProfileMetaList items={profileMeta} className="player-profile__meta" />
            </aside>
          </div>
        </section>
      )}
    </main>
  );
}

const ratingColumns: Array<TableColumn<RatingRow>> = [
  { key: "system", header: "Система", render: (row) => row.system },
  { key: "points", header: "Очки", render: (row) => row.points },
  { key: "matches", header: "Матчи", render: (row) => row.matches },
  { key: "wins", header: "Победы", render: (row) => row.wins },
  { key: "winRate", header: "% побед", render: (row) => row.winRate },
];
