import { TournamentListItem } from "@/types/tournament";
import DataTable, { TableColumn } from "./DataTable";
import PrimaryButton from "./PrimaryButton";
import { useRouter } from "next/navigation";

type TournamentListTableProps = {
    tournaments: TournamentListItem[]
}

export default function TournamentListTable({ tournaments }: TournamentListTableProps) {
    const router = useRouter();

    const statusMap = {
        upcoming: "Предстоит",
        ongoing: "В процессе",
        finished: "Завершен",
    };

    const columns: Array<TableColumn<TournamentListItem>> = [
        {
            key: "status",
            header: "Статус",
            render: (row) => statusMap[row.status as keyof typeof statusMap] ?? row.status
        },
        {
            key: "startDate",
            header: "Дата начала",
            className: "tournaments-table__datetime",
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
            className: "tournaments-table__participants",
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