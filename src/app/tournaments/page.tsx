"use client";

import "./tournaments.css";
import { useState } from "react";
import DataTable, { type TableColumn } from "@/components/DataTable";
import PrimaryButton from "@/components/PrimaryButton";
import CreateTournamentModal from "@/app/tournaments/CreateTournamentModal";
import {
  tournamentsService,
  type TournamentCreatePayload,
  type TournamentStatusLabel,
  type TournamentView,
} from "@/services/tournaments/tournamentsService";

export default function TournamentsPage() {
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [tournaments, setTournaments] = useState<TournamentView[]>(() => tournamentsService.getTournamentViews());

  const statusClassByValue: Record<TournamentStatusLabel, string> = {
    "Идет": "status-badge status-badge--active",
    "Завершен": "status-badge status-badge--finished",
    "Скоро": "status-badge status-badge--soon",
  };

  const columns: Array<TableColumn<TournamentView>> = [
    {
      key: "status",
      header: "Состояние",
      className: "tournaments-table__status",
      render: (row) => (
        <span className={statusClassByValue[row.statusLabel]}>
          {row.statusLabel}
        </span>
      ),
    },
    {
      key: "startAt",
      header: "Дата",
      className: "tournaments-table__datetime",
      render: (row) => row.startAtLabel,
    },
    {
      key: "name",
      header: "Название турнира",
      render: (row) => row.name,
    },
    {
        key: "bracket",
        header: "Описание",
        render: (row) => row.bracket,
    },
    /*{
      key: "location",
      header: "Геолокация",
      render: (row) => `${row.country}, ${row.city}`,
    },
    */{
      key: "organizer",
      header: "Организатор",
      render: (row) => row.organizerName,
    },
    {
      key: "participants",
      header: "Участники",
      className: "tournaments-table__participants",
      render: (row) => row.participantsCount,
    },
    {
      key: "details",
      header: "Детали",
      className: "tournaments-table__details",
      render: () => <PrimaryButton text="Детали" width="100%" />,
    },
  ];

  function handleCreateTournament(payload: TournamentCreatePayload) {
    tournamentsService.createTournament(payload);
    setTournaments(tournamentsService.getTournamentViews());
  }

  return (
    <main className="tournaments-page">
      <section className="card tournaments-card">
        <div className="tournaments-card__header">
          <h1 className="tournaments-title">Турниры</h1>
          <PrimaryButton text="Создать турнир" onClick={() => setIsCreateModalOpen(true)} />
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
      />
    </main>
  );
}