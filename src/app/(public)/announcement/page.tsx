"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Heart, MapPin, Megaphone } from "lucide-react";
import AppSectionBandFresh from "@/components/layout/AppSectionBandFresh";
import AnnouncementListCard, { type AnnouncementItem } from "@/components/announcement/AnnouncementListCard";
import SearchAndFilterBar from "@/components/announcement/SearchAndFilterBar";
import Pagination from "@/components/page/Pagination";
import "@/styles/announcement/common.css";
import "@/styles/announcement/cards.css";
import "@/styles/announcement/animated-list.css";
import "@/styles/tables/Pagination.css";
import {
  readAnnouncementFavoriteIds,
  writeAnnouncementFavoriteIds,
} from "@/lib/announcementFavorites";
import { ANNOUNCEMENT_LIST_SEED } from "@/data/announcementSeed";
import { type FilterState } from "@/hooks/useAnnouncementFilters";
function normalizeAnnouncementListItem(raw: any): AnnouncementItem {
  return {
    id: Number(raw?.id ?? 0),
    title: String(raw?.title ?? "Без названия"),
    description: String(raw?.description ?? ""),
    categoryLabel: String(raw?.categoryLabel ?? raw?.category_label ?? "Категория не указана"),
    city: String(raw?.city ?? "Город не указан"),
    priceLabel: String(raw?.priceLabel ?? raw?.price_label ?? "Договорная"),
    publishedAt: String(raw?.publishedAt ?? raw?.published_at ?? "Только что"),
    imageUrl: raw?.imageUrl ?? raw?.image_url ?? undefined,
  };
}

async function loadAnnouncements(): Promise<AnnouncementItem[]> {
  const response = await fetch("/api/announcements", {
    method: "GET",
    cache: "no-store",
  });
  if (!response.ok) throw new Error("Failed to load announcements");
  const payload = await response.json();
  const rows = Array.isArray(payload) ? payload : Array.isArray(payload?.items) ? payload.items : [];
  return rows.map(normalizeAnnouncementListItem).filter((item: AnnouncementItem) => item.id > 0);
}

export default function AnnouncementPage() {
  const [viewMode, setViewMode] = useState<"cards" | "list">("cards");
  const [announcements, setAnnouncements] = useState<AnnouncementItem[]>(ANNOUNCEMENT_LIST_SEED);
  const [favoriteIds, setFavoriteIds] = useState<number[]>(() => readAnnouncementFavoriteIds());
  const [page, setPage] = useState(1);
  const [filters, setFilters] = useState<FilterState>({
    search: "",
    country: "",
    city: "",
    type: "",
    priceMin: "",
    priceMax: "",
    rating: "",
    sortBy: "date",
    // New fields for dynamic filtering
    category: "",
    subcategory: "",
    priceType: "",
    condition: "",
    price: "",
    priceHourly: "",
    // Equipment specific fields
    diameter: "",
    material: "",
    numbering: "",
    cueBallColor: "",
    cueBallDiameter: "",
    manufacturer: "",
    size: "",
    slabThickness: "",
    furnitureType: "",
    view: "",
    trimming: "",
    composition: "",
    accessoryType: "",
    // Coach/Master fields
    experience: "",
    qualification: "",
    actionType: "",
  });
  const serverFilterOptions = {
    categories: [] as Array<{ value: string; label: string }>,
    cities: [] as Array<{ value: string; label: string }>,
    priceTypes: [] as Array<{ value: string; label: string }>,
  };

  const filtered = useMemo(() => {
    let filteredItems = announcements;

    // Search filter
    if (filters.search.trim()) {
      const query = filters.search.toLowerCase().trim();
      filteredItems = filteredItems.filter(
        (item) => item.title.toLowerCase().includes(query) || item.description.toLowerCase().includes(query),
      );
    }

    // Category filter (using country field for category)
    if (filters.country) {
      filteredItems = filteredItems.filter((item) => 
        item.categoryLabel.toLowerCase().includes(filters.country.toLowerCase())
      );
    }

    // City filter
    if (filters.city) {
      filteredItems = filteredItems.filter((item) => 
        item.city.toLowerCase().includes(filters.city.toLowerCase())
      );
    }

    // Type filter (using categoryLabel as type)
    if (filters.type) {
      filteredItems = filteredItems.filter((item) => 
        item.categoryLabel.toLowerCase().includes(filters.type.toLowerCase())
      );
    }

    // Price range filter
    if (filters.priceMin || filters.priceMax) {
      filteredItems = filteredItems.filter((item) => {
        const price = item.priceLabel;
        // In real app, this would parse actual numeric price
        return true; // Simplified for now
      });
    }

    // Sort
    filteredItems = [...filteredItems].sort((a, b) => {
      switch (filters.sortBy) {
        case "date":
          return new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime();
        case "name":
          return a.title.localeCompare(b.title);
        case "rating":
          // In real app, this would sort by actual rating
          return 0;
        case "price":
          // In real app, this would sort by actual price
          return 0;
        default:
          return 0;
      }
    });

    return filteredItems;
  }, [announcements, filters]);

  // Пагинация
  const itemsPerPage = 12;
  const total = Math.ceil(filtered.length / itemsPerPage);
  const startIndex = (page - 1) * itemsPerPage;
  const paginatedData = filtered.slice(startIndex, startIndex + itemsPerPage);
  const filteredCount = filtered.length;

  useEffect(() => {
    const media = window.matchMedia("(max-width: 760px)");
    function syncMobileMode(event: MediaQueryList | MediaQueryListEvent) {
      if (event.matches) setViewMode("cards");
    }
    syncMobileMode(media);
    media.addEventListener("change", syncMobileMode);
    return () => {
      media.removeEventListener("change", syncMobileMode);
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    async function bootstrapAnnouncements() {
      try {
        const data = await loadAnnouncements();
        if (!cancelled && data.length > 0) {
          setAnnouncements(data);
        }
      } catch {
        // keep seed fallback until backend endpoint is ready
      }
    }
    void bootstrapAnnouncements();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    writeAnnouncementFavoriteIds(favoriteIds);
  }, [favoriteIds]);

  const handleFiltersChange = (newFilters: FilterState) => {
    setFilters(newFilters);
    setPage(1); // Reset to first page when filters change
  };

  function toggleFavorite(id: number) {
    setFavoriteIds((current) =>
      current.includes(id) ? current.filter((itemId) => itemId !== id) : [...current, id],
    );
  }

  return (
    <main className="page-shell">
      <div className="page-shell__wrap max-w w-full">
        <AppSectionBandFresh
          greenTitle="Лента платформы"
          title="Объявления"
          type="announcement"
          icon={Megaphone}
          filters={false}
          showFilters={false}
          tournamentsCount={announcements.length}
          manager={true}
          searchValue={filters.search}
          onSearchChange={(value) => handleFiltersChange({ ...filters, search: value })}
          viewMode={viewMode}
          onViewModeChange={setViewMode}
          announcementFilters={{
            categories: [],
            cities: [],
            priceTypes: [],
          }}
        />

        <SearchAndFilterBar
          viewMode={viewMode}
          onViewModeChange={setViewMode}
          onFiltersChange={handleFiltersChange}
        />

        <section className="announcement-page">
          {filtered.length === 0 ? (
            <p className="announcement-page__empty">Объявления не найдены.</p>
          ) : (
            <>
              {viewMode === "cards" ? (
                <div className="announcement-page__list">
                  {paginatedData.map((item, index) => (
                    <div key={item.id}>
                      <AnnouncementListCard
                        item={item}
                        isFavorite={favoriteIds.includes(item.id)}
                        onToggleFavorite={toggleFavorite}
                      />
                    </div>
                  ))}
                </div>
              ) : (
                <div className="announcement-page__list-view">
                  {paginatedData.map((item) => (
                    <div key={item.id} className="announcement-card-horizontal">
                      <Link href={`/announcement/${item.id}`} className="announcement-card-horizontal__content">
                        <div className="announcement-card-horizontal__image-container">
                          <Image
                            className="announcement-card-horizontal__image"
                            src={item.imageUrl || `https://picsum.photos/seed/announcement-${item.id}/320/220`}
                            alt={item.title}
                            fill
                            sizes="(max-width: 768px) 100vw, 120px"
                            unoptimized
                          />
                        </div>
                        <div className="announcement-card-horizontal__info">
                          <h3 className="announcement-card-horizontal__title">{item.title}</h3>
                          <p className="announcement-card-horizontal__description">{item.description}</p>
                          <div className="announcement-card-horizontal__meta">
                            <span className="announcement-card-horizontal__category">{item.categoryLabel}</span>
                            <span className="announcement-card-horizontal__location">
                              <MapPin size={12} />
                              {item.city}
                            </span>
                            <span className="announcement-card-horizontal__price">{item.priceLabel}</span>
                          </div>
                          <div className="announcement-card-horizontal__footer">
                            <span className="announcement-card-horizontal__footer-link">Подробнее →</span>
                          </div>
                        </div>
                        
                        {/* 🏷 STATUS */}
                        {item.condition && (
                          <span className="announcement-card-horizontal__status">
                            {item.condition === "used" ? "Б/У" : "Новое"}
                          </span>
                        )}
                        
                        {/* ❤️ FAVORITE */}
                        <button
                          type="button"
                          className={`announcement-card-horizontal__favorite ${
                            favoriteIds.includes(item.id) ? "is-favorite" : ""
                          }`}
                          onMouseDown={(e) => {
                            e.preventDefault();
                          }}
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            toggleFavorite(item.id);
                          }}
                        >
                          <Heart size={16} fill={favoriteIds.includes(item.id) ? "currentColor" : "none"} />
                        </button>
                      </Link>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
          <Pagination
            page={page}
            totalPages={total}
            onPageChange={setPage}
            ariaLabel="Страницы объявлений снизу"
          />
        </section>
      </div>
    </main>
  );
}
