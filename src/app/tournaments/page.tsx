"use client";

import "./tournaments.css";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import DataTable, { type TableColumn } from "@/components/DataTable";
import PrimaryButton from "@/components/PrimaryButton";
import CreateTournamentModal from "@/app/tournaments/CreateTournamentModal";
import CreateClubModal from "@/app/tournaments/CreateClubModal";
import { tournamentService } from "@/services/tournamentsService";
import { clubService } from "@/services/clubService";
import type { Club } from "@/types/club";
import type { CreateTournamentRequest, Tournament } from "@/types/tournament";

export default function TournamentsPage() {
  const router = useRouter();
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isCreateClubModalOpen, setIsCreateClubModalOpen] = useState(false);
  const [tournaments, setTournaments] = useState<Tournament[]>([]);
  const [clubs, setClubs] = useState<Club[]>([]);

  useEffect(() => {
    async function loadData() {
      const [tournamentsData, clubsData] = await Promise.all([tournamentService.getAll(), clubService.getAll()]);
      setTournaments(tournamentsData);
      setClubs(clubsData);
    }

    void loadData();
  }, []);

  const columns: Array<TableColumn<Tournament>> = [
    {
      key: "createdAt",
      header: "Дата создания",
      className: "tournaments-table__datetime",
      render: (row) => new Date(row.createdAt).toLocaleDateString(),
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
      key: "tablesCount",
      header: "Столы",
      className: "tournaments-table__participants",
      render: (row) => row.club.tablesCount,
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

  async function handleCreateClub(payload: Club) {
    const created = await clubService.create({
      name: payload.name,
      description: payload.description,
      photoUrl: payload.photoUrl,
      country: payload.country,
      city: payload.city,
      address: payload.address,
      latitude: payload.latitude,
      longitude: payload.longitude,
      tablesCount: payload.tablesCount,
      contactPhone: payload.contactPhone,
    });

    setClubs((prev) => [...prev, created]);
  }

  return (
    <main className="page-shell">
      <div className="page-shell__wrap max-w w-full">
      <section className="card tournaments-card">
        <div className="tournaments-card__header">
          <h1 className="tournaments-title">Турниры</h1>
          <div className="tournaments-card__actions">
            <PrimaryButton text="Создать клуб" onClick={() => setIsCreateClubModalOpen(true)} />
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
      <CreateClubModal
        isOpen={isCreateClubModalOpen}
        onClose={() => setIsCreateClubModalOpen(false)}
        onCreate={handleCreateClub}
      />
      </div>
    </main>
  );
}