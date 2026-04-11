import { TournamentListItem } from "@/types/tournament";
import DataTable, { TableColumn } from "./DataTable";
import PrimaryButton from "./PrimaryButton";
import { useRouter } from "next/navigation";

type TournamentListTableProps = {
    tournaments: TournamentListItem[]
}

export default function TournamentListTable({ tournaments }: TournamentListTableProps) {
    const router = useRouter();

    const columns: Array<TableColumn<TournamentListItem>> = [
        {
            key: "startDate",
            header: "Дата создания",
            className: "tournaments-table__datetime",
            render: (row) => row.startDate,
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
            header: "Количество участников",
            className: "tournaments-table__participants",
            render: (row) => row.participantsCount,
        },
        {
            key: "details",
            header: "Детали",
            className: "tournaments-table__details",
            render: (row) => (
                <PrimaryButton text="Детали" width="100%" onClick={() => router.push(`/tournaments/${row.id}`)} />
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