"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { NAV_FROM, withNavigationFrom } from "@/components/BackLink";
import DataTable, { type TableColumn } from "./DataTable";
import { User } from "@/types/user";

const RATING_SNAPSHOT_KEY = "billiard_rating_snapshot";

type Trend = "up" | "down" | "same";

function trend(prev: number | undefined, curr: number): Trend {
  if (prev === undefined) return "same";
  if (curr > prev) return "up";
  if (curr < prev) return "down";
  return "same";
}

const trendClass: Record<Trend, string> = {
  up: "table-change table-change--up",
  down: "table-change table-change--down",
  same: "table-change table-change--same",
};

const trendSymbol: Record<Trend, string> = {
  up: "↑",
  down: "↓",
  same: "•",
};

type PlayerTableProps = {
  players: User[];
  offset?: number;
};

export default function PlayerTable({ players, offset = 0 }: PlayerTableProps) {
  const router = useRouter();
  const [prevById, setPrevById] = useState<Record<number, number>>({});

  useEffect(() => {
    try {
      setPrevById(JSON.parse(localStorage.getItem(RATING_SNAPSHOT_KEY) || "{}"));
    } catch {
      setPrevById({});
    }
  }, []);

  useEffect(() => {
    if (!players.length) return;
    try {
      const raw = localStorage.getItem(RATING_SNAPSHOT_KEY);
      const next: Record<number, number> = raw ? JSON.parse(raw) : {};
      for (const p of players) next[p.id] = p.rating;
      localStorage.setItem(RATING_SNAPSHOT_KEY, JSON.stringify(next));
    } catch {
      /* ignore */
    }
  }, [players]);

  const columns: Array<TableColumn<User>> = [
    { key: "index", header: "#", render: (_, index) => offset + index + 1 },
    {
      key: "change",
      header: "Изм.",
      render: (item) => {
        const t = trend(prevById[item.id], item.rating);
        return (
          <span className={trendClass[t]} title={t === "same" ? "Без изменений" : t === "up" ? "Рейтинг вырос" : "Рейтинг снизился"}>
            {trendSymbol[t]}
          </span>
        );
      },
    },
    {
      key: "player",
      header: "Игрок",
      render: (item) => (
        <div className="player-table__user">
          <Image src={`https://picsum.photos/seed/avatar-${item.id + 1}/120/120`} alt={item.firstName} width={34} height={34} />
          <span className="player-table__link">{item.firstName}</span>
        </div>
      ),
    },
    { key: "location", header: "Откуда", render: (item) => item.city },
    { key: "score", header: "Рейтинг", render: (item) => item.rating },
    // { key: "title", header: "Звание/разряд", render: (item) => item.title },
    // { key: "wins", header: "Победы", render: (item) => item.wins },
    // { key: "matches", header: "Матчи", render: (item) => item.matches },
    // { key: "winRate", header: "% побед", render: (item) => item.winRate },
  ];

  return (
    <DataTable
      rows={players}
      columns={columns}
      getRowKey={(row) => row.id}
      tableClassName="player-table"
      rowClassName="player-table__row"
      onRowClick={(row) =>
        void router.push(withNavigationFrom(`/profile/${row.id}`, { from: NAV_FROM.rating }))
      }
      rowAriaLabel={(row) => `Открыть профиль ${row.firstName}`}
    />
  );
}