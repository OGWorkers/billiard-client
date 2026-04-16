import DataTable, { TableColumn } from "./DataTable";
import "@/styles/PlayerTable.css";
import { TournamentPlayer } from "@/types/tournament";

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