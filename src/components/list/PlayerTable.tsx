"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { NAV_FROM, withNavigationFrom } from "@/components/layout/BackLink";
import DataTable, { type TableColumn } from "./DataTable";
import { User } from "@/types/user";
import { TournamentPlayer } from "@/types/tournament";
import "@/styles/tables/PlayerTable.css";
import { CircleUser } from "lucide-react";

const RATING_SNAPSHOT_KEY = "billiard_rating_snapshot";

type Trend = "up" | "down" | "same";

// Создаем общий тип для всех возможных данных в таблице
type TableRowData = User | TournamentPlayer | { id: string; [key: string]: unknown };

function trend(prev: number | undefined, curr: number): Trend {
  if (prev === undefined) return "same";
  if (curr > prev) return "up";
  if (curr < prev) return "down";
  return "same";
}

const trendClass: Record<Trend, string> = {
  up: "player-table__trend player-table__trend--up",
  down: "player-table__trend player-table__trend--down",
  same: "player-table__trend player-table__trend--same",
};

const trendSymbol: Record<Trend, string> = {
  up: "↑",
  down: "↓",
  same: "•",
};

const rankBadgeClass: Record<number, string> = {
  1: "player-table__rank-badge--gold",
  2: "player-table__rank-badge--silver",
  3: "player-table__rank-badge--bronze",
};

function winPctTier(pct: number): "high" | "mid" | "low" {
  if (pct >= 55) return "high";
  if (pct >= 35) return "mid";
  return "low";
}

type PlayerTableProps = {
  players: User[] | TournamentPlayer[];
  offset?: number;
  variant?: "rating" | "tournament";
  hideChangeColumn?: boolean;
  loading?: boolean;
};

function getPrimaryRating(user: User) {
  return (
    user.ratings?.find((rating) => rating.category?.toLowerCase().includes("cuefed")) ??
    user.ratings?.[0]
  );
}

export default function PlayerTable({
  players,
  offset = 0,
  variant = "rating",
  hideChangeColumn = false,
  loading = false,
}: PlayerTableProps) {
  const router = useRouter();
  const [prevById, setPrevById] = useState<Record<number, number>>({});

  useEffect(() => {
    if (variant !== "rating") return;

    const savedData = localStorage.getItem(RATING_SNAPSHOT_KEY);
    if (savedData) {
      try {
        const parsed = JSON.parse(savedData);
        requestAnimationFrame(() => {
          setPrevById(parsed);
        });
      } catch {
        requestAnimationFrame(() => {
          setPrevById({});
        });
      }
    }
  }, [variant]);

  useEffect(() => {
    if (variant !== "rating" || !players.length) return;

    try {
      const raw = localStorage.getItem(RATING_SNAPSHOT_KEY);
      const next: Record<number, number> = raw ? JSON.parse(raw) : {};

      for (const p of players as User[]) {
        if (p.id && p.rating !== undefined) {
          next[p.id] = p.rating;
        }
      }

      localStorage.setItem(RATING_SNAPSHOT_KEY, JSON.stringify(next));
    } catch {
      /* ignore */
    }
  }, [players, variant]);

  const ratingColumns: Array<TableColumn<User>> = [
    {
      key: "index",
      header: "#",
      render: (_: User, index: number) => {
        const rank = offset + index + 1;
        const mod = rank <= 3 ? rankBadgeClass[rank] : "player-table__rank-badge--muted";
        return <span className={`player-table__rank-badge ${mod}`}>{rank}</span>;
      },
    },
    {
      key: "change",
      header: "Изм.",
      render: (item: User) => {
        const t = trend(prevById[item.id], item.rating);
        return <span className={trendClass[t]}>{trendSymbol[t]}</span>;
      },
    },
    {
      key: "player",
      header: "Игрок",
      render: (item: User) => {
        const name = `${item.lastName} ${item.firstName}`.trim();
        const photo = item.photoUrl?.trim();

        return (
          <div className="player-table__user">
            {photo ? (
              <Image 
                src={photo} 
                alt={name} 
                className="player-table__avatar" 
                width={34} 
                height={34}
                unoptimized // Добавьте это, если домены картинок динамические
              />
            ) : (
              <Image
                src={`https://picsum.photos/seed/avatar-${item.id}/68/68`}
                alt={name}
                width={34}
                height={34}
              />
            )}
            <span className="player-table__link">{name}</span>
          </div>
        );
      },
    },
    { key: "score", header: "Рейтинг", render: (item: User) => item.rating },
    { key: "matches", header: "Матчей", render: (item: User) => item.matches },
    { key: "wins", header: "Победы", render: (item: User) => item.wins },
    {
      key: "winRate",
      header: "% побед",
      render: (item: User) => {
        const pct = getPrimaryRating(item)?.winsProcent ?? item.winsProcent ?? 0;
        const tier = winPctTier(pct);
        const clamped = Math.min(100, Math.max(0, pct));

        return (
          <div className="player-table__winpct">
            <span className={`player-table__winpct-value player-table__winpct-value--${tier}`}>
              {pct.toFixed(1)}%
            </span>
            <div className="player-table__win-bar">
              <div
                className={`player-table__win-bar-fill player-table__win-bar-fill--${tier}`}
                style={{ width: `${clamped}%` }}
              />
            </div>
          </div>
        );
      },
    },
  ].filter((column) => !(hideChangeColumn && column.key === "change"));

  const tournamentColumns: Array<TableColumn<TournamentPlayer>> = [
    {
      key: "index",
      header: "№",
      className: "player-table__col-index",
      render: (_: TournamentPlayer, index: number) => (
        <span className="player-table__rank-badge player-table__rank-badge--muted">
          {index + 1}
        </span>
      ),
    },
    {
      key: "player",
      header: "Игрок",
      render: (item: TournamentPlayer) => {
        const name = `${item.firstName} ${item.lastName}`;

        return (
          <div className="player-table__user">
            {item.photoUrl ? (
              <Image
                src={item.photoUrl}
                alt={name}
                className="player-table__avatar"
                width={34}
                height={34}
                unoptimized
              />
            ) : (
              <div className="player-table__avatar player-table__avatar--fallback">
                <CircleUser />
              </div>
            )}
            <span className="player-table__link">{name}</span>
          </div>
        );
      },
    },
  ];

  // Исправляем ошибки с 'any' через приведение к базовому типу колонки
  const columns =
    variant === "tournament"
      ? (tournamentColumns as Array<TableColumn<TableRowData>>)
      : (ratingColumns as Array<TableColumn<TableRowData>>);

  const skeletonRows = Array.from({ length: 8 }, (_, index) => ({
    id: `skeleton-${index}`,
  }));

  const skeletonColumns: Array<TableColumn<{ id: string }>> = [
    { key: "index", header: "#", render: () => <span className="player-table__skeleton player-table__skeleton--xs" /> },
    { key: "change", header: "Изм.", render: () => <span className="player-table__skeleton player-table__skeleton--xs" /> },
    {
      key: "player",
      header: "Игрок",
      render: () => (
        <div className="player-table__skeleton-user">
          <span className="player-table__skeleton player-table__skeleton--avatar" />
          <span className="player-table__skeleton player-table__skeleton--name" />
        </div>
      ),
    },
    { key: "score", header: "Рейтинг", render: () => <span className="player-table__skeleton player-table__skeleton--sm" /> },
    { key: "matches", header: "Матчей", render: () => <span className="player-table__skeleton player-table__skeleton--sm" /> },
    { key: "wins", header: "Победы", render: () => <span className="player-table__skeleton player-table__skeleton--sm" /> },
    { key: "winRate", header: "% побед", render: () => <span className="player-table__skeleton player-table__skeleton--md" /> },
  ].filter((column) => !(hideChangeColumn && column.key === "change"));

  const isLoadingRows = loading && variant === "rating";
  
  // Убираем explicit any
  const renderedColumns = isLoadingRows
    ? (skeletonColumns as Array<TableColumn<TableRowData>>)
    : columns;
    
  const renderedRows = isLoadingRows 
    ? (skeletonRows as TableRowData[]) 
    : (players as TableRowData[]);

  return (
    <div
      className={`player-table__root ${
        variant === "tournament" ? "player-table__root--compact" : ""
      }`}
    >
      <DataTable
        rows={renderedRows}
        columns={renderedColumns}
        getRowKey={(row) => String(row.id)}
        tableClassName="player-table"
        rowClassName="player-table__row"
        onRowClick={
          variant === "rating" && !isLoadingRows
            ? (row) =>
                void router.push(
                  withNavigationFrom(`/profile/${row.id}`, {
                    from: NAV_FROM.rating,
                  }),
                )
            : undefined
        }
      />
    </div>
  );
}