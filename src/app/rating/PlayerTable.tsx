"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import DataTable, { type TableColumn } from "../../components/DataTable";

type Rating = {
  id: number;
  player: string;
  avatar: string;
  location: string;
  score: number;
  title: string;
  wins: number;
  matches: number;
  winRate: string;
  change: "up" | "down" | "same";
  gender: "male" | "female";
  discipline: "Снукер" | "Пирамида" | "Пул" | "Китайский бильярд";
};

type PlayerTableProps = {
  players: Rating[];
  offset?: number;
};

const changeSymbolMap: Record<Rating["change"], string> = {
  up: "↑",
  down: "↓",
  same: "•",
};

export default function PlayerTable({ players, offset = 0 }: PlayerTableProps) {
  const router = useRouter();
  const columns: Array<TableColumn<Rating>> = [
    { key: "index", header: "#", render: (_, index) => offset + index + 1 },
    {
      key: "change",
      header: "Изм.",
      render: (item) => <span className={`table-change table-change--${item.change}`}>{changeSymbolMap[item.change]}</span>,
    },
    {
      key: "player",
      header: "Игрок",
      render: (item) => (
        <div className="player-table__user">
          <Image src={item.avatar} alt={item.player} width={34} height={34} />
          <span className="player-table__link">{item.player}</span>
        </div>
      ),
    },
    { key: "location", header: "Откуда", render: (item) => item.location },
    { key: "score", header: "Рейтинг", render: (item) => item.score },
    { key: "title", header: "Звание/разряд", render: (item) => item.title },
    { key: "wins", header: "Победы", render: (item) => item.wins },
    { key: "matches", header: "Матчи", render: (item) => item.matches },
    { key: "winRate", header: "% побед", render: (item) => item.winRate },
  ];

  return (
    <DataTable
      rows={players}
      columns={columns}
      getRowKey={(row) => row.id}
      tableClassName="player-table"
      rowClassName="player-table__row"
      onRowClick={(row) => void router.push(`/rating/${row.id}`)}
      rowAriaLabel={(row) => `Открыть профиль ${row.player}`}
    />
  );
}