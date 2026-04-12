"use client";

/**
 * Общий UI блока профиля: аватар, ФИО, мета (пол, город, рейтинг, контакты), таблица «Рейтинги».
 * Подключает profile.css. Не отвечает за загрузку данных — получает готового User в props.
 */

import Image from "next/image";
import DataTable, { type TableColumn } from "@/components/list/DataTable";
import InfoCard from "@/components/card/InfoCard";
import ProfileMetaList from "@/components/list/ProfileMetaList";
import type { User } from "@/types/user";
import "./profile.css";

type RatingRow = {
  system: string;
  points: number | string;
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

const ratingColumns: Array<TableColumn<RatingRow>> = [
  { key: "system", header: "Система", render: (row) => row.system },
  { key: "points", header: "Очки", render: (row) => row.points },
  { key: "matches", header: "Матчи", render: (row) => row.matches },
  { key: "wins", header: "Победы", render: (row) => row.wins },
  { key: "winRate", header: "% побед", render: (row) => row.winRate },
];

export default function ProfileBody({ player }: { player: User }) {
  const profileMeta = [
    { label: "Пол", value: formatGender(player.gender) },
    { label: "Город", value: player.city || "—" },
    { label: "Рейтинг (очки)", value: String(player.rating ?? "—") },
    { label: "Email", value: player.email || "—" },
    { label: "Телефон", value: player.phone || "—" },
  ];

  const ratingRows: RatingRow[] = [
    {
      system: "Общий рейтинг",
      points: player.rating ?? 0,
      matches: "—",
      wins: "—",
      winRate: "—",
    },
  ];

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
