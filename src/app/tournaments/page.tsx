"use client";



import "./tournaments.css";

import { useEffect, useMemo, useState } from "react";

import PrimaryButton from "@/components/PrimaryButton";

import CreateTournamentModal from "@/components/CreateTournamentModal";

import TournamentListCard from "@/components/TournamentListCard";

import TournamentFilters from "@/components/TournamentFilters";
import { defaultTournamentFilterState } from "@/types/tournamentFilters";

import { tournamentService } from "@/services/tournamentsService";

import { clubService } from "@/services/clubService";

import { filterTournaments } from "@/utils/tournamentFilter";

import type { Club } from "@/types/club";

import type { CreateTournamentRequest, TournamentListItem } from "@/types/tournament";

import "@/styles/TournamentFilters.css";



export default function TournamentsPage() {

  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  const [tournaments, setTournaments] = useState<TournamentListItem[]>([]);

  const [clubs, setClubs] = useState<Club[]>([]);

  const [filters, setFilters] = useState(() => defaultTournamentFilterState());



  async function loadData() {

    const [tournamentsData, clubsData] = await Promise.all([tournamentService.getAll(), clubService.getAll()]);

    setTournaments(tournamentsData);

    setClubs(clubsData);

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

                <TournamentListCard tournaments={filteredTournaments} />

              )}

            </div>

          </div>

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

