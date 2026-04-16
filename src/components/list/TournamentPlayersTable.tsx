import DataTable, { TableColumn } from "./DataTable";
import "@/styles/PlayerTable.css";
import { TournamentPlayer } from "@/types/tournament";
import { User as UserIcon } from "lucide-react";

type Props = {
  players: TournamentPlayer[];
};

export default function TournamentPlayersTable({ players }: Props) {
  const columns: Array<TableColumn<TournamentPlayer>> = [
    {
      key: "index",
      header: "№",
      render: (_, index) => (
        <span className="player-table__rank-badge player-table__rank-badge--muted">
          {index + 1}
        </span>
      ),
    },
    {
      key: "player",
      header: "Аватар",
      render: (item) => (
        <div className="player-table__user">
          {item.photoUrl ? (
            <img
              src={item.photoUrl}
              alt={`${item.firstName} ${item.lastName}`}
              className="player-table__avatar"
            />
          ) : (
            <div className="player-table__avatar player-table__avatar--fallback">
              <UserIcon size={16} />
            </div>
          )}
        </div>
      ),
    },
    {
      key: "firstName",
      header: "Имя",
      render: (item) => item.firstName,
    },
    {
      key: "lastName",
      header: "Фамилия",
      render: (item) => item.lastName,
    },
  ];

  return (
    <div className="player-table__root player-table__root--compact">
      <DataTable
        rows={players}
        columns={columns}
        getRowKey={(row) => row.id}
        tableClassName="player-table"
        rowClassName="player-table__row"
      />
    </div>
  );
}
