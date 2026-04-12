import { TournamentListItem } from "@/types/tournament";
import { tournamentStatusLabel } from "@/utils/tournamentStatus";
import DataTable, { TableColumn } from "./DataTable";
import PrimaryButton from "../button/PrimaryButton";
import { useRouter } from "next/navigation";

type TournamentListTableProps = {
    tournaments: TournamentListItem[]
}

export default function TournamentListTable({ tournaments }: TournamentListTableProps) {
    const router = useRouter();

    const columns: Array<TableColumn<TournamentListItem>> = [
        {
            key: "status",
            header: "Статус",
            render: (row) => tournamentStatusLabel(row.status),
        },
        {
            key: "startDate",
            header: "Дата начала",
            render: (row) => new Date(row.startDate).toLocaleString("ru-RU"),
        },
        {
            key: "title",
            header: "Название турнира",
            render: (row) => row.title,
        },
        {
            key: "description",
            header: "Описание",
            render: (row) => row.description,
        },
        {
            key: "location",
            header: "Локация",
            render: (row) => `${row.club.country}, ${row.club.city}`,
        },
        {
            key: "club",
            header: "Клуб",
            render: (row) => row.club.name,
        },
        {
            key: "participantsCount",
            header: "Кол-во участников",
            render: (row) => row.participantsCount,
        },
        {
            key: "details",
            header: "Действие",
            className: "tournaments-table__details",
            render: (row) => (
                <>
                    <PrimaryButton text="Детали" width="100%" onClick={() => router.push(`/tournaments/${row.id}`)} />
                    <PrimaryButton text="Редактировать" />
                </>
            ),
        },
    ];


    return (<DataTable
        columns={columns}
        rows={tournaments}
        getRowKey={(row) => row.id}
        tableClassName="tournaments-table"
        rowClassName="tournaments-table__row"
    />)
}