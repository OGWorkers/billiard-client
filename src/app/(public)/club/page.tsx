"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useMemo, useState } from "react";
import Pagination from "@/components/page/Pagination";
import AppSectionBandFresh from "@/components/layout/AppSectionBandFresh";
import "./clubs.css";
import type { ClubListItem, ClubMapMarker } from "@/types/club";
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

const PAGE_SIZE = 40;

function formatClubsRange(start: number, end: number, total: number): string {
  if (total === 0) return "Показано 0 из 0 клубов";
  return `Показано ${start}–${end} из ${total} клубов`;
}

export default function ClubsListPage() {
  const [items, setItems] = useState<ClubListItem[]>([]);
  const [total, setTotal] = useState(0);
  const [listLimit, setListLimit] = useState(PAGE_SIZE);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [page, setPage] = useState(1);
  const [activeTab, setActiveTab] = useState<"list" | "map">("list");
  const [mapMarkers, setMapMarkers] = useState<ClubMapMarker[]>([]);
  const [mapLoaded, setMapLoaded] = useState(false);

  const handleSearchChange = useCallback((value: string) => {
    setSearchQuery(value);
    setPage(1);
  }, []);

  useEffect(() => {
    let cancelled = false;

    void (async () => {
      setIsLoading(true);
      try {
        const res = await clubService.getList({
          page,
          limit: PAGE_SIZE,
          q: searchQuery.trim() || undefined,
        });
        if (!cancelled) {
          setItems(res.items);
          setTotal(res.total);
          setListLimit(res.limit > 0 ? res.limit : PAGE_SIZE);
        }
      } catch {
        if (!cancelled) {
          setItems([]);
          setTotal(0);
        }
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [page, searchQuery]);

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

  /** Маркеры только для карты; фильтр по строке поиска локально по полям маркера */
  const mapClubsForView = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return mapMarkers
      .filter((m) => {
        if (!q) return true;
        return (
          m.clubName.toLowerCase().includes(q) ||
          m.city.toLowerCase().includes(q) ||
          m.address.toLowerCase().includes(q)
        );
      })
      .map((m) => ({
        id: m.id,
        clubId: m.clubId,
        slug: m.clubSlug,
        name: m.clubName,
        latitude: m.latitude,
        longitude: m.longitude,
        address: m.address,
        city: m.city,
        contactPhone: m.contactPhone ?? undefined,
      }));
  }, [mapMarkers, searchQuery]);

  const totalPages = Math.max(1, Math.ceil(total / listLimit));
  const effectivePage = Math.min(page, totalPages);

  const listRange = useMemo(() => {
    if (total === 0) return { start: 0, end: 0, total: 0 };
    const start = (effectivePage - 1) * listLimit + 1;
    const end = Math.min(effectivePage * listLimit, total);
    return { start, end, total };
  }, [total, effectivePage, listLimit]);

  return (
    <main className="page-shell">
      <div className="page-shell__wrap max-w w-full">
        <AppSectionBandFresh
          greenTitle="Каталог клубов"
          title="Клубы"
          type="clubs"
          icon={Building2}
          filters={false}
          clubsCount={total}
          manager={true} // результат проверки на менеджера сюда засунь Костя
          searchValue={searchQuery}
          onSearchChange={handleSearchChange}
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
                  : items.map((clubItem) => (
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
