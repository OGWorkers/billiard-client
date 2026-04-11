"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import DataTable, { type TableColumn } from "../../components/DataTable";
import { User } from "@/types/user";

// const changeSymbolMap: Record<Rating["change"], string> = {
//   up: "↑",
//   down: "↓",
//   same: "•",
// };

type PlayerTableProps = {
  players: User[];
  offset?: number;
};

export default function PlayerTable({ players, offset = 0 }: PlayerTableProps) {
  const router = useRouter();
  const columns: Array<TableColumn<User>> = [
    { key: "index", header: "#", render: (_, index) => offset + index + 1 },
    {
      key: "change",
      header: "Изм.",
      render: (item) => <span className={`table-change table-change--same`}>•</span>,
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
      onRowClick={(row) => void router.push(`/profile/${row.id}`)}
      rowAriaLabel={(row) => `Открыть профиль ${row.firstName}`}
    />
  );
}