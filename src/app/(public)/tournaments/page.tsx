"use client";

import "./tournaments.css";

import { useState } from "react";

import TournamentListCard from "@/components/card/TournamentListCard";
import Pagination from "@/components/page/Pagination";
import AppSectionBandFresh from "@/components/layout/AppSectionBandFresh";
import LoadingSkeleton from "@/components/feedback/LoadingSkeleton";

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
    loading,
    error,
  } = useTournamentsClient(searchQuery);

  const hasActiveFilters =
    searchQuery.trim().length > 0 ||
    filters.status !== "all" ||
    filters.dateFrom.trim().length > 0 ||
    filters.dateTo.trim().length > 0;

  return (
    <main className="page-shell">
      <div className="page-shell__wrap max-w w-full">
        <AppSectionBandFresh
          className="tournament-band"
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
          tournamentDateFrom={filters.dateFrom}
          onTournamentDateFromChange={(dateFrom) =>
            setFilters({
              ...filters,
              dateFrom,
            })
          }
          tournamentDateTo={filters.dateTo}
          onTournamentDateToChange={(dateTo) =>
            setFilters({
              ...filters,
              dateTo,
            })
          }
        />

        <section className="tournaments">
          <div className="tournaments-board">
            <div className="tournaments-board__main">
              {loading ? (
                <div className="tournaments-page__grid tournaments-page__grid--skeleton" aria-hidden>
                  {Array.from({ length: 6 }).map((_, index) => (
                    <article key={`tournament-skeleton-${index}`} className="tournaments-page__card tournaments-page__card--skeleton">
                      <div className="tournaments-page__card-media tournaments-page__card-media--skeleton" />
                      <div className="tournaments-page__card-body">
                        <LoadingSkeleton lines={2} />
                        <LoadingSkeleton lines={3} />
                        <LoadingSkeleton lines={1} />
                      </div>
                    </article>
                  ))}
                </div>
              ) : error ? (
                <p className="tournaments-board__empty">
                  <strong>Ошибка загрузки.</strong>
                  <br />
                  {error}
                </p>
              ) : totalCount === 0 && !hasActiveFilters ? (
                <p className="tournaments-board__empty">
                  <strong>Пока нет турниров.</strong>
                  <br />
                  Создайте первый — кнопка «Создать турнир» справа вверху.
                </p>
              ) : filteredCount === 0 || (totalCount === 0 && hasActiveFilters) ? (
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