"use client";

import dynamic from "next/dynamic";
import { useEffect, useMemo, useState } from "react";
import Pagination from "@/components/page/Pagination";
import AppSectionBandFresh from "@/components/layout/AppSectionBandFresh";
import "./clubs.css";
import type { Club, ClubMapMarker } from "@/types/club";
import { clubService } from "@/services/clubService";
import { Building2 } from "lucide-react";
import ClubListCard from "@/components/club/ClubListCard";
import LoadingSkeleton from "@/components/feedback/LoadingSkeleton";

const GeocodeMap = dynamic(() => import("@/components/map/GeocodeMap"), {
  ssr: false,
  loading: () => (
    <div className="clubs-map-loading card-surface" aria-busy="true" aria-label="Загрузка карты" />
  ),
});

export const CLUB_LIST_PATH = "/club";

function formatClubsRange(start: number, end: number, total: number): string {
  if (total === 0) return "Показано 0 из 0 клубов";
  return `Показано ${start}–${end} из ${total} клубов`;
}

export default function ClubsListPage() {
  const [clubs, setClubs] = useState<Club[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [page, setPage] = useState(1);
  const [activeTab, setActiveTab] = useState<"list" | "map">("list");
  const [mapMarkers, setMapMarkers] = useState<ClubMapMarker[]>([]);
  const [mapLoaded, setMapLoaded] = useState(false);

  useEffect(() => {
    async function loadData() {
      setIsLoading(true);
      try {
        const clubsData = await clubService.getAll();
        setClubs(clubsData);
      } catch {
        setClubs([]);
      } finally {
        setIsLoading(false);
      }
    }

    void loadData();
  }, []);

  useEffect(() => {
    if (activeTab !== "map" || mapLoaded) return;
    let cancelled = false;

    void (async () => {
      try {
        const markers = await clubService.getMap();
        if (!cancelled) {
          setMapMarkers(markers);
          setMapLoaded(true);
        }
      } catch {
        if (!cancelled) {
          setMapMarkers([]);
          setMapLoaded(true);
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [activeTab, mapLoaded]);

  const filteredClubs = useMemo(() => {
    const q = searchQuery.toLowerCase();

    return clubs.filter(
      (club) => club.name.toLowerCase().includes(q) || club.city.toLowerCase().includes(q),
    );
  }, [clubs, searchQuery]);

  /** Маркеры = филиалы: GET /clubs/map; slug подмешиваем из каталога при отсутствии в ответе. */
  const mapClubsForView = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return mapMarkers
      .filter((m) => {
        if (!q) return true;
        const full = clubs.find((c) => c.id === m.clubId);
        const nameOk = m.clubName.toLowerCase().includes(q);
        const cityOk = m.city.toLowerCase().includes(q);
        const addrOk = m.address.toLowerCase().includes(q);
        const listNameOk = (full?.name ?? "").toLowerCase().includes(q);
        return nameOk || cityOk || addrOk || listNameOk;
      })
      .map((m) => {
        const full = clubs.find((c) => c.id === m.clubId);
        const phone = m.contactPhone?.trim() || full?.contactPhone;
        return {
          id: m.id,
          clubId: m.clubId,
          slug: m.clubSlug ?? full?.slug,
          name: m.clubName,
          latitude: m.latitude,
          longitude: m.longitude,
          address: m.address,
          city: m.city,
          contactPhone: phone,
        };
      });
  }, [mapMarkers, clubs, searchQuery]);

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
                {isLoading
                  ? Array.from({ length: 8 }).map((_, index) => (
                      <article key={`club-skeleton-${index}`} className="club-list-card club-list-card--skeleton" aria-hidden>
                        <div className="club-list-card__media club-list-card__media--skeleton" />
                        <div className="club-list-card__body">
                          <LoadingSkeleton lines={2} />
                          <LoadingSkeleton lines={3} />
                          <LoadingSkeleton lines={1} />
                        </div>
                      </article>
                    ))
                  : paginatedClubs.map((clubItem) => (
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
            <div className="clubs-map-container card-surface">
              <GeocodeMap clubs={mapClubsForView} />
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
