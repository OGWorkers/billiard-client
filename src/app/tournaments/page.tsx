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
import TournamentListTable from "@/components/TournamentListTable";

export default function TournamentsPage() {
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
          <TournamentListTable tournaments={tournaments} />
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