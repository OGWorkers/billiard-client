"use client";

import "./tournaments.css";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import DataTable, { type TableColumn } from "@/components/DataTable";
import PrimaryButton from "@/components/PrimaryButton";
import CreateTournamentModal from "@/app/tournaments/CreateTournamentModal";
import { tournamentService } from "@/services/tournamentsService";
import { clubService } from "@/services/clubService";
import type { Club } from "@/types/club";
import type { CreateTournamentRequest, TournamentListItem } from "@/types/tournament";

export default function TournamentsPage() {
  const router = useRouter();
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [tournaments, setTournaments] = useState<TournamentListItem[]>([]);
  const [clubs, setClubs] = useState<Club[]>([]);


  useEffect(() => {
    async function loadData() {
      const [tournamentsData, clubsData] = await Promise.all([tournamentService.getAll(), clubService.getAll()]);
      setTournaments(tournamentsData);
      setClubs(clubsData);
    }

    void loadData();
  }, []);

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

  async function handleCreateTournament(payload: CreateTournamentRequest) {
    const created = await tournamentService.create(payload);
    setTournaments((prev) => [...prev, created]);
  }

  return (
    <main className="page-shell">
      <div className="page-shell__wrap max-w w-full">
      <section className="tournaments">
        <div className="tournaments-header">
          <h1 className="tournaments-title">Турниры</h1>
          <div className="tournaments-actions">
            <PrimaryButton text="Создать турнир" onClick={() => setIsCreateModalOpen(true)} />
          </div>
        </div>
        <DataTable
          columns={columns}
          rows={tournaments}
          getRowKey={(row) => row.id}
          tableClassName="tournaments-table"
          rowClassName="tournaments-table__row"
        />
      </section>
      <CreateTournamentModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onCreate={handleCreateTournament}
        clubs={clubs}
      />
      </div>
    </main>
  );
}