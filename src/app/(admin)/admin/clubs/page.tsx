"use client";

import "@/styles/admin/AdminClubs.css";
import "@/app/(public)/club/clubs.css";

import { useEffect, useMemo, useState } from "react";
import { clubService } from "@/services/clubService";
import LoadingSkeleton from "@/components/feedback/LoadingSkeleton";
import ClubListCard from "@/components/club/ClubListCard";
import Input from "@/components/form/InputComponent";
import Pagination from "@/components/page/Pagination";
import type { Club } from "@/types/club";

const PAGE_SIZE = 12;

export default function AdminClubsPage() {
  const [clubs, setClubs] = useState<Club[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [page, setPage] = useState(1);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    clubService
      .getAll()
      .then((data) => {
        if (!cancelled) setClubs(data);
      })
      .catch(() => {
        if (!cancelled) setError("Не удалось загрузить клубы.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return clubs;
    return clubs.filter((c) => c.name.toLowerCase().includes(q));
  }, [clubs, searchQuery]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));

  const currentPage = useMemo(() => {
    const clamped = Math.min(page, totalPages);
    return filtered.slice((clamped - 1) * PAGE_SIZE, clamped * PAGE_SIZE);
  }, [filtered, page, totalPages]);

  const handleSearch = (value: string) => {
    setSearchQuery(value);
    setPage(1);
  };

  return (
    <section className="admin-clubs">
      <div className="admin-clubs__heading dashboard-section__header">
        <h1 className="dashboard-section__title">Клубы</h1>
        <p className="dashboard-section__subtitle">
          Просматривайте все зарегистрированные клубы и быстро находите нужный
          по названию.
        </p>
      </div>

      <div className="admin-clubs__panel">
        <div className="admin-clubs__toolbar">
          <Input
            variant="theme-search"
            value={searchQuery}
            onChange={handleSearch}
            placeholder="Поиск по названию клуба"
            className="admin-clubs__search"
          />

          <p className="admin-clubs__counter" aria-live="polite">
            {loading
              ? "Загрузка клубов..."
              : `Найдено: ${filtered.length} из ${clubs.length}`}
          </p>
        </div>

        {loading ? (
          <div
            className="admin-clubs__skeletons"
            aria-label="Загрузка клубов"
          >
            {Array.from({ length: 6 }).map((_, i) => (
              <LoadingSkeleton
                key={i}
                lines={4}
                className="admin-clubs__skeleton"
              />
            ))}
          </div>
        ) : error ? (
          <p className="admin-clubs__status admin-clubs__status--error">
            {error}
          </p>
        ) : currentPage.length > 0 ? (
          <>
            <div className="clubs-grid">
              {currentPage.map((club) => (
                <ClubListCard
                  key={club.id}
                  club={club}
                  hrefBasePath="/admin/clubs"
                />
              ))}
            </div>

            {totalPages > 1 && (
              <Pagination
                page={Math.min(page, totalPages)}
                totalPages={totalPages}
                onPageChange={setPage}
                customClass="admin-clubs__pagination"
                ariaLabel="Пагинация клубов"
              />
            )}
          </>
        ) : (
          <p className="admin-clubs__status">
            {searchQuery.trim()
              ? "По вашему запросу клубы не найдены."
              : "Клубы пока не зарегистрированы."}
          </p>
        )}
      </div>
    </section>
  );
}
