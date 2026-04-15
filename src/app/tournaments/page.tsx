"use client";

import "./tournaments.css";
import "@/styles/TournamentFilters.css";

import { useRouter } from "next/navigation";

import PrimaryButton from "@/components/button/PrimaryButton";
import TournamentListCard from "@/components/card/TournamentListCard";
import TournamentFilters from "@/components/tournament/TournamentFilters";

import { useAuth } from "@/store/authStore";
import Pagination from "@/components/page/Pagination";

import { useTournamentsClient } from "@/hooks/useTournamentsClient";

export default function TournamentsPage() {
  const router = useRouter();
  const user = useAuth((s) => s.user);

  const {
    data,
    filteredCount,
    totalCount,
    page,
    setPage,
    filters,
    setFilters,
    total,
  } = useTournamentsClient();

  return (
    <main className="page-shell">
      <div className="page-shell__wrap max-w w-full">
        <section className="tournaments">
          <div className="tournaments-header">
            <h1 className="tournaments-title">Турниры</h1>
            <div className="tournaments-actions">
              {user ? (
                <PrimaryButton text="Создать турнир" onClick={() => router.push("/tournaments/create")} />
              ) : null}
              <Pagination page={page} totalPages={total} onPageChange={setPage} ariaLabel="Страницы турниров сверху" customClass="up-pagination" />
            </div>
          </div>

          <div className="tournaments-board">
            {/* <TournamentFilters
              value={filters}
              onChange={setFilters}
              filteredCount={filteredCount}
              totalCount={totalCount}
            /> */}

            <div className="tournaments-board__main">
              {totalCount === 0 ? (
                <p className="tournaments-board__empty">
                  <strong>Пока нет турниров.</strong>
                  <br />
                  Создайте первый — кнопка «Создать турнир» справа вверху.
                </p>
              ) : filteredCount === 0 ? (
                <p className="tournaments-board__empty">
                  <strong>По заданным условиям ничего не найдено.</strong>
                  <br />
                  Измените фильтры или сбросьте даты — так проще найти подходящий турнир.
                </p>
              ) : (
                <TournamentListCard tournaments={data} />
              )}
            </div>
          </div>

          <Pagination page={page} totalPages={total} onPageChange={setPage} ariaLabel="Страницы турниров снизу" />

        </section>

      </div>
    </main>
  );

}