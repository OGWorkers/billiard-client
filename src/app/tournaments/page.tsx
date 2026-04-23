"use client";

import "./tournaments.css";
import "@/styles/tournaments/TournamentFilters.css";

import { useState } from "react";

import TournamentListCard from "@/components/card/TournamentListCard";
import Pagination from "@/components/page/Pagination";
import AppSectionBandFresh from "@/components/layout/AppSectionBandFresh";

import { useTournamentsClient } from "@/hooks/useTournamentsClient";

import { Trophy } from "lucide-react";

export default function TournamentsPage() {
  const [searchQuery, setSearchQuery] = useState("");

  const {
    data,
    filteredCount,
    totalCount,
    page,
    setPage,
    filters,
    setFilters,
    total,
  } = useTournamentsClient(searchQuery);

  return (
    <main className="page-shell">
      <div className="page-shell__wrap max-w w-full">
        <AppSectionBandFresh
          greenTitle="Мероприятия"
          title="Турниры"
          type="tournaments"
          icon={Trophy}
          filters={true}
          tournamentsCount={totalCount} 
          manager={true}
          searchValue={searchQuery}
          onSearchChange={setSearchQuery}
          statusValue={filters.status}
          onStatusChange={(status) =>
            setFilters({
              ...filters,
              status,
            })
          }
        />

        <section className="tournaments">
          <div className="tournaments-board">
            <div className="tournaments-board__main">
              {totalCount === 0 ? (
                <p className="tournaments-board__empty">
                  <strong>Пока нет турниров.</strong>
                  <br />
                  Создайте первый — кнопка «Создать турнир» справа вверху.
                </p>
              ) : filteredCount === 0 ? (
                <p className="tournaments-board__empty">
                  <strong>Ничего не найдено.</strong>
                  <br />
                  Попробуйте изменить поиск или фильтры.
                </p>
              ) : (
                <TournamentListCard tournaments={data} />
              )}
            </div>
          </div>

          <Pagination
            page={page}
            totalPages={total}
            onPageChange={setPage}
            ariaLabel="Страницы турниров снизу"
          />
        </section>
      </div>
    </main>
  );
}