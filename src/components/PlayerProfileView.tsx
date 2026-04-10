"use client";

import Image from "next/image";
import { useMemo } from "react";
import DataTable, { type TableColumn } from "@/components/DataTable";
import InfoCard from "@/components/InfoCard";
import ProfileMetaList from "@/components/ProfileMetaList";
import type { User } from "@/types/user";

type RatingRow = {
  system: string;
  points: number;
  matches: string;
  wins: string;
  winRate: string;
};

export function formatFullName(u: User): string {
  return [u.lastName, u.firstName, u.middleName].filter(Boolean).join(" ");
}

function formatGender(g: string): string {
  const key = g.trim().toLowerCase();
  if (key === "male" || key === "m" || key === "мужской") return "Мужской";
  if (key === "female" || key === "f" || key === "женский") return "Женский";
  return g;
}

function formatIso(iso: string, time?: boolean): string {
  if (!iso?.trim()) return "—";
  const t = Date.parse(iso);
  if (!Number.isFinite(t)) return iso;
  const d = new Date(t);
  return time ? d.toLocaleString("ru-RU", { dateStyle: "short", timeStyle: "short" }) : d.toLocaleDateString("ru-RU");
}

type PlayerProfileViewProps = {
  player: User;
  /** Полный личный кабинет: контакты, даты, служебные поля */
  fullAccount?: boolean;
};

export default function PlayerProfileView({ player, fullAccount }: PlayerProfileViewProps) {
  const profileMeta = useMemo(() => {
    const base = [
      { label: "Пол", value: formatGender(player.gender) },
      { label: "Город", value: player.city || "—" },
      { label: "Рейтинг (очки)", value: String(player.rating ?? "—") },
    ];
    if (!fullAccount) return base;
    return [
      ...base,
      { label: "Email", value: player.email || "—" },
      { label: "Телефон", value: player.phone || "—" },
      // { label: "Дата рождения", value: formatIso(player.birthDate) },
    ];
  }, [player, fullAccount]);

  const ratingRows: RatingRow[] = useMemo(() => {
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

  const avatarSrc = `https://picsum.photos/seed/avatar-${player.id + 1}/800/800`;

  return (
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
  );
}

const ratingColumns: Array<TableColumn<RatingRow>> = [
  { key: "system", header: "Система", render: (row) => row.system },
  { key: "points", header: "Очки", render: (row) => row.points },
  { key: "matches", header: "Матчи", render: (row) => row.matches },
  { key: "wins", header: "Победы", render: (row) => row.wins },
  { key: "winRate", header: "% побед", render: (row) => row.winRate },
];
