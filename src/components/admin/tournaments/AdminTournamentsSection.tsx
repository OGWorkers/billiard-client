"use client";

import "@/styles/admin/AdminTournaments.css"

import { useState } from "react";

import TournamentListCard from "@/components/card/TournamentListCard";
import { useTournamentsClient } from "@/hooks/useTournamentsClient";
import LoadingSkeleton from "@/components/feedback/LoadingSkeleton";
import Pagination from "@/components/page/Pagination";
import Input from "@/components/form/InputComponent";

export default function AdminTournamentsSection () {
    const [searchQuery, setSearchQuery] = useState("");

    const {
        data,
        filteredCount,
        totalCount,
        loading,
        error,
        page,
        setPage,
        total,
    } = useTournamentsClient(searchQuery);

    const hasResults = filteredCount > 0;

    return (
        <section className="admin-tournaments">
            <div className="admin-tournaments__heading dashboard-section__header">
                <h1 className="dashboard-section__title">Турниры</h1>
                <p className="dashboard-section__subtitle">
                    Управляйте опубликованными турнирами и быстро находите нужный по названию.
                </p>
            </div>

            <div className="admin-tournaments__panel">
                <div className="admin-tournaments__toolbar">
                    <Input
                        variant="theme-search"
                        value={searchQuery}
                        onChange={setSearchQuery}
                        placeholder="Поиск по названию турнира"
                        className="admin-tournaments__search"
                    />

                    <p className="admin-tournaments__counter" aria-live="polite">
                        {loading
                            ? "Загрузка турниров..."
                            : `Найдено: ${filteredCount} из ${totalCount}`}
                    </p>
                </div>

                {loading ? (
                    <div className="admin-tournaments__skeletons" aria-label="Загрузка турниров">
                        <LoadingSkeleton lines={6} className="admin-tournaments__skeleton" />
                        <LoadingSkeleton lines={6} className="admin-tournaments__skeleton" />
                        <LoadingSkeleton lines={6} className="admin-tournaments__skeleton" />
                    </div>
                ) : error ? (
                    <p className="admin-tournaments__status admin-tournaments__status--error">{error}</p>
                ) : hasResults ? (
                    <>
                        <TournamentListCard tournaments={data} isAdmin />

                        {total > 1 ? (
                            <Pagination
                                page={page}
                                totalPages={total}
                                onPageChange={setPage}
                                customClass="admin-tournaments__pagination"
                                ariaLabel="Пагинация турниров"
                            />
                        ) : null}
                    </>
                ) : (
                    <p className="admin-tournaments__status">
                        {searchQuery.trim()
                            ? "По вашему запросу турниры не найдены."
                            : "Турниры пока не опубликованы."}
                    </p>
                )}
            </div>
        </section>
    )
}