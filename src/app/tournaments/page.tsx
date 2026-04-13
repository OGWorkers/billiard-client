"use client";

import "./tournaments.css";
import "@/styles/TournamentFilters.css";

import { useEffect, useMemo, useState } from "react";

import PrimaryButton from "@/components/button/PrimaryButton";
import TournamentListCard from "@/components/card/TournamentListCard";
import TournamentFilters from "@/components/tournament/TournamentFilters";
import TournamentFormModal from "@/components/form/TournamentFormModal";

import type { CreateTournamentRequest, TournamentListItem } from "@/types/tournament";
import { defaultTournamentFilterState } from "@/types/tournamentFilters";
import type { Club } from "@/types/club";

import { tournamentService } from "@/services/tournamentsService";
import { clubService } from "@/services/clubService";

import { filterTournaments } from "@/utils/tournamentFilter";

import { useAuth } from "@/store/authStore";
import Pagination from "@/components/page/Pagination";

export default function TournamentsPage() {
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [tournaments, setTournaments] = useState<TournamentListItem[]>([]);
  const [clubs, setClubs] = useState<Club[]>([]);
  const [filters, setFilters] = useState(() => defaultTournamentFilterState());
  const [page, setPage] = useState(1);
  const user = useAuth((s) => s.user);

  const pageSize = 10;

  async function loadData() {
    const [tournamentsData, clubsData] = await Promise.all([tournamentService.getAll(), clubService.getAll(user?.id)]);
    setTournaments(tournamentsData);
    setClubs(clubsData);
    setPage(1);
  }

  useEffect(() => {
    void loadData();
  }, []);

  const filteredTournaments = useMemo(
    () => filterTournaments(tournaments, filters),
    [tournaments, filters],
  );

  async function handleCreateTournament(payload: CreateTournamentRequest) {
    await tournamentService.create(payload);
    void loadData();
  }

  const totalPages = useMemo(
    () => Math.max(1, Math.ceil(filteredTournaments.length / pageSize)),
    [filteredTournaments.length, pageSize],
  );

  const pagedTournaments = useMemo(
    () => filteredTournaments.slice((page - 1) * pageSize, page * pageSize),
    [filteredTournaments, page, pageSize],
  );

  return (
    <main className="page-shell">
      <div className="page-shell__wrap max-w w-full">
        <section className="tournaments">
          <div className="tournaments-header">
            <h1 className="tournaments-title">Турниры</h1>
            <div className="tournaments-actions">
              <PrimaryButton text="Создать турнир" onClick={() => setIsCreateModalOpen(true)} />
              <Pagination page={page} totalPages={totalPages} onPageChange={setPage} ariaLabel="Страницы турниров сверху" />
            </div>
          </div>

          <div className="tournaments-board">
            <TournamentFilters
              value={filters}
              onChange={setFilters}
              filteredCount={filteredTournaments.length}
              totalCount={tournaments.length}
            />

            <div className="tournaments-board__main">
              {tournaments.length === 0 ? (
                <p className="tournaments-board__empty">
                  <strong>Пока нет турниров.</strong>
                  <br />
                  Создайте первый — кнопка «Создать турнир» справа вверху.
                </p>
              ) : filteredTournaments.length === 0 ? (
                <p className="tournaments-board__empty">
                  <strong>По заданным условиям ничего не найдено.</strong>
                  <br />
                  Измените фильтры или сбросьте даты — так проще найти подходящий турнир.
                </p>
              ) : (
                <TournamentListCard tournaments={pagedTournaments} />
              )}
            </div>
          </div>

          <Pagination page={page} totalPages={totalPages} onPageChange={setPage} ariaLabel="Страницы турниров снизу" />

        </section>
        <TournamentFormModal
          isOpen={isCreateModalOpen}
          onClose={() => setIsCreateModalOpen(false)}
          onSubmit={handleCreateTournament}
          clubs={clubs}
          titleText="Создать турнир"
          submitText="Создать турнир"
        />
      </div>
    </main>
  );

}

