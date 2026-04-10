"use client";

import { useEffect, useMemo, useState } from "react";

import { CreateTournamentModal } from "@/components/tournaments/create-tournament-modal";
import { TournamentCard } from "@/components/tournaments/tournament-card";
import {
  TournamentFilters,
  type TournamentFilterValue,
} from "@/components/tournaments/tournament-filters";
import { getTournamentStatus } from "@/lib/tournaments/tournament-status";
import type { Tournament } from "@/types/tournaments";

import "./page.css";

export default function TournamentsPage() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [filter, setFilter] = useState<TournamentFilterValue>("all");
  const [tournaments, setTournaments] = useState<Tournament[]>([]);

  useEffect(() => {
    const loadTournaments = async () => {
      const response = await fetch("/api/tournaments");
      const data = (await response.json()) as { tournaments: Tournament[] };
      setTournaments(data.tournaments);
      setIsLoading(false);
    };

    void loadTournaments();
  }, []);

  const filtered = useMemo(
    () =>
      tournaments.filter((tournament) => {
        if (filter === "all") {
          return true;
        }

        return (
          getTournamentStatus(tournament.startDate, tournament.endDate) === filter
        );
      }),
    [filter, tournaments],
  );

  return (
    <main className="tournaments-page">
      <div className="tournaments-page__head">
        <h1 className="tournaments-page__title">Турниры</h1>
        <button
          type="button"
          className="tournaments-page__create-button"
          onClick={() => setIsModalOpen(true)}
        >
          Создать турнир
        </button>
      </div>

      <TournamentFilters value={filter} onChange={setFilter} />

      {isLoading ? (
        <p className="tournaments-page__empty">Загрузка...</p>
      ) : filtered.length === 0 ? (
        <p className="tournaments-page__empty">
          По выбранному фильтру турниров пока нет.
        </p>
      ) : (
        <section className="tournaments-page__list">
          {filtered.map((tournament) => (
            <TournamentCard key={tournament.id} tournament={tournament} />
          ))}
        </section>
      )}

      <CreateTournamentModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onCreated={(createdTournament) => {
          setTournaments((prev) => [...prev, createdTournament]);
        }}
      />
    </main>
  );
}
