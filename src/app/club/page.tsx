"use client";

import { useEffect, useMemo, useState } from "react";
import Pagination from "@/components/page/Pagination";
import AppSectionBandFresh from "@/components/layout/AppSectionBandFresh";
import "./clubs.css";
import { Club } from "@/types/club";
import { clubService } from "@/services/clubService";
import { Building2 } from "lucide-react";
import ClubListCard from "@/components/club/ClubListCard";

export const CLUB_LIST_PATH = "/club";

function formatClubsRange(start: number, end: number, total: number): string {
  if (total === 0) return "Показано 0 из 0 клубов";
  return `Показано ${start}–${end} из ${total} клубов`;
}

export default function ClubsListPage() {
  const [clubs, setClubs] = useState<Club[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [page, setPage] = useState(1);
  const [activeTab, setActiveTab] = useState<"list" | "map">("list");

  useEffect(() => {
    async function loadData() {
      const clubsData = await clubService.getAll();
      setClubs(clubsData);
    }

    void loadData();
  }, []);

  const filteredClubs = useMemo(() => {
    const q = searchQuery.toLowerCase();

    return clubs.filter(
      (club) => club.name.toLowerCase().includes(q) || club.city.toLowerCase().includes(q),
    );
  }, [clubs, searchQuery]);

  const pageSize = 40;
  const totalPages = Math.max(1, Math.ceil(filteredClubs.length / pageSize));
  const effectivePage = Math.min(page, totalPages);

  const paginatedClubs = useMemo(() => {
    const start = (effectivePage - 1) * pageSize;
    return filteredClubs.slice(start, start + pageSize);
  }, [filteredClubs, effectivePage]);

  const listRange = useMemo(() => {
    const total = filteredClubs.length;
    if (total === 0) return { start: 0, end: 0, total: 0 };
    const start = (effectivePage - 1) * pageSize + 1;
    const end = Math.min(effectivePage * pageSize, total);
    return { start, end, total };
  }, [filteredClubs.length, effectivePage]);

  return (
    <main className="page-shell">
      <div className="page-shell__wrap max-w w-full">
        <AppSectionBandFresh
          greenTitle="Каталог клубов"
          title="Клубы"
          type="clubs"
          icon={Building2}
          filters={false}
          clubsCount={clubs.length}
          manager={true} // результат проверки на менеджера сюда засунь Костя
          searchValue={searchQuery}
          onSearchChange={setSearchQuery}
          clubsTab={activeTab}
          onClubsTabChange={setActiveTab}
        />
        <section className="clubs-page">
          {activeTab === "list" ? (
            <>
              <section className="clubs-grid">
                {paginatedClubs.map((clubItem) => (
                  <ClubListCard
                    key={clubItem.id}
                    club={clubItem}
                    hrefBasePath={CLUB_LIST_PATH}
                  />
                ))}
              </section>

              <div className="clubs-toolbar clubs-toolbar--bottom">
                <p className="clubs-page__range-text" aria-live="polite">
                  {formatClubsRange(
                    listRange.start,
                    listRange.end,
                    listRange.total,
                  )}
                </p>
                <div className="clubs-toolbar__pages-col">
                  <span
                    className="clubs-toolbar__pages-spacer"
                    aria-hidden="true"
                  />
                  <Pagination
                    page={effectivePage}
                    totalPages={totalPages}
                    onPageChange={setPage}
                    ariaLabel="Страницы списка клубов снизу"
                  />
                </div>
              </div>
            </>
          ) : (
            <div className="clubs-map-placeholder card-surface">
              Это карта перезагрузите страницу!
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
