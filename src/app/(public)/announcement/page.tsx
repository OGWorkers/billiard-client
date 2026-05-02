"use client";

import { useCallback, useEffect, useState } from "react";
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
import { type FilterState } from "@/hooks/useAnnouncementFilters";
import { announcementService } from "@/services/announcementService";
import { toApiAssetUrl } from "@/lib/apiAsset";
import type {
  AnnouncementCategoryType,
  AnnouncementListItem as AnnouncementListItemDto,
  AnnouncementSortField,
  SortOrder,
} from "@/types/announcement";

const EQUIPMENT_SUBCATEGORIES = new Set(['balls', 'tables', 'cues', 'accessories', 'chalk', 'cases', 'gloves']);

const SUBCATEGORY_LABELS: Record<string, string> = {
  balls: "Шары",
  tables: "Столы",
  cues: "Кии",
  accessories: "Аксессуары",
  chalk: "Мел",
  cases: "Чехлы",
  gloves: "Перчатки",
  coach: "Тренер",
  master: "Мастер",
};

function getSubcategoryLabel(subcategory: string): string {
  return SUBCATEGORY_LABELS[subcategory] ?? subcategory;
}

function resolveCategoryStr(raw: AnnouncementListItemDto['category']): string {
  if (!raw) return '';
  if (typeof raw === 'string') return raw as string;
  if (typeof raw === 'object' && 'category' in (raw as object)) {
    return (raw as { category: string }).category;
  }
  return '';
}

function isEquipmentItem(item: AnnouncementListItemDto): boolean {
  return resolveCategoryStr(item.category) === 'equipment' || EQUIPMENT_SUBCATEGORIES.has(item.subcategory);
}

function formatCategoryLabel(item: AnnouncementListItemDto): string {
  if (isEquipmentItem(item)) {
    return `Оборудование / ${getSubcategoryLabel(item.subcategory)}`;
  }

  if (item.subcategory === "coach") return "Услуги / Тренер";
  if (item.subcategory === "master") return "Услуги / Мастер";
  return `Услуги / ${getSubcategoryLabel(item.subcategory)}`;
}

function formatPriceLabel(item: AnnouncementListItemDto): string {
  if (item.priceType === "negotiable" || !item.price) return "Договорная";
  if (item.priceType === "hourly") {
    return `${item.price.toLocaleString()} ${item.currency} / ч`;
  }

  return `${item.price.toLocaleString()} ${item.currency}`;
}

function getCardCategory(
  item: AnnouncementListItemDto,
): AnnouncementItem["category"] {
  if (isEquipmentItem(item)) return "equipment";
  if (item.subcategory === "coach") return "coach";
  if (item.subcategory === "master") return "master";
  return undefined;
}

function getConditionFilter(
  condition: FilterState["condition"],
): "new" | "used" | undefined {
  if (condition === "new" || condition === "used") return condition;
  return undefined;
}

function normalizeAnnouncementListItem(raw: AnnouncementListItemDto): AnnouncementItem {
  const createdAt = new Date(raw.createdAt);

  return {
    id: raw.id,
    slug: raw.slug,
    title: raw.title || "Без названия",
    description: raw.description || "",
    city: raw.city || "Город не указан",
    categoryLabel: formatCategoryLabel(raw),
    priceLabel: formatPriceLabel(raw),
    publishedAt: Number.isNaN(createdAt.getTime())
      ? "Только что"
      : createdAt.toLocaleDateString("ru-RU", { day: "numeric", month: "short" }),
    imageUrl: raw.previewImage ?? undefined,
    condition: raw.condition,
    category: getCardCategory(raw),
    subcategory: raw.subcategory,
    price_type: raw.priceType,
    price: raw.price,
    created_at: raw.createdAt ? new Date(raw.createdAt).toISOString() : undefined,
  };
}

function getBackendCategory(filters: FilterState): AnnouncementCategoryType | undefined {
  if (filters.category === "equipment") return "equipment";
  if (filters.category === "coach" || filters.category === "master") return "service";
  return undefined;
}

function getBackendSubcategory(filters: FilterState): string | undefined {
  if (filters.category === "coach" || filters.category === "master") {
    return filters.category;
  }

  return filters.subcategory || undefined;
}

function areFiltersEqual(a: FilterState, b: FilterState): boolean {
  const keys = Object.keys(a) as Array<keyof FilterState>;
  return keys.every((key) => a[key] === b[key]);
}

function parseOptionalNumber(value: string): number | undefined {
  if (!value) return undefined;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : undefined;
}

function getBackendSort(sortBy: FilterState["sortBy"]): {
  sort: AnnouncementSortField;
  order: SortOrder;
} {
  switch (sortBy) {
    case "price_asc":
      return { sort: "price", order: "asc" };
    case "price_desc":
      return { sort: "price", order: "desc" };
    case "date":
      return { sort: "createdAt", order: "desc" };
    case "date_desc":
      return { sort: "createdAt", order: "asc" };
    default:
      return { sort: "createdAt", order: "desc" };
  }
}

export default function AnnouncementPage() {
  const [viewMode, setViewMode] = useState<"cards" | "list">("cards");
  const [announcements, setAnnouncements] = useState<AnnouncementItem[]>([]);
  const [favoriteIds, setFavoriteIds] = useState<number[]>(() => readAnnouncementFavoriteIds());
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [filters, setFilters] = useState<FilterState>({
    search: "",
    country: "",
    city: "",
    type: "",
    priceMin: "",
    priceMax: "",
    rating: "",
    sortBy: "date",
    category: "",
    subcategory: "",
    priceType: "",
    condition: "",
    price: "",
    priceHourly: "",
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
    experience: "",
    qualification: "",
    actionType: "",
  });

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
      setIsLoading(true);
      try {
        const response = await announcementService.getAll({
          page,
          limit: 10,
          search: filters.search.trim() || undefined,
          city: filters.city || undefined,
          category: getBackendCategory(filters),
          subcategory: getBackendSubcategory(filters),
          condition: getConditionFilter(filters.condition),
          priceType: (filters.priceType as "fixed" | "negotiable" | "hourly") || undefined,
          priceMin: parseOptionalNumber(filters.priceMin),
          priceMax: parseOptionalNumber(filters.priceMax),
          ...getBackendSort(filters.sortBy),
        });

        if (!cancelled) {
          setAnnouncements(
            response.data
              .map(normalizeAnnouncementListItem)
              .filter((item) => item.id > 0),
          );
          setTotalPages(Math.max(response.meta.totalPages, 1));
        }
      } catch {
        if (!cancelled) {
          setAnnouncements([]);
          setTotalPages(1);
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }
    void bootstrapAnnouncements();
    return () => {
      cancelled = true;
    };
  }, [page, filters]);

  useEffect(() => {
    writeAnnouncementFavoriteIds(favoriteIds);
  }, [favoriteIds]);

  const handleFiltersChange = useCallback((newFilters: FilterState) => {
    setFilters((current) => {
      if (areFiltersEqual(current, newFilters)) {
        return current;
      }
      setPage(1);
      return newFilters;
    });
  }, []);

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
          {!isLoading && announcements.length === 0 ? (
            <p className="announcement-page__empty">Объявления не найдены.</p>
          ) : (
            <>
              {viewMode === "cards" ? (
                <div className="announcement-page__list">
                  {announcements.map((item) => (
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
                  {announcements.map((item) => (
                    <div key={item.id} className="announcement-card-horizontal">
                      <Link href={`/announcement/${item.slug ?? item.id}`} className="announcement-card-horizontal__content">
                        <div className="announcement-card-horizontal__image-container">
                          <Image
                            className="announcement-card-horizontal__image"
                            src={toApiAssetUrl(item.imageUrl) || `https://picsum.photos/seed/announcement-${item.id}/320/220`}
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
                        
                        {item.condition && (
                          <span className="announcement-card-horizontal__status">
                            {item.condition === "used" ? "Б/У" : "Новое"}
                          </span>
                        )}
                        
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
            totalPages={totalPages}
            onPageChange={setPage}
            ariaLabel="Страницы объявлений снизу"
          />
        </section>
      </div>
    </main>
  );
}