"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Heart, MapPin, Megaphone, Tag } from "lucide-react";
import AppSectionBandFresh from "@/components/layout/AppSectionBandFresh";
import AnnouncementListCard, { type AnnouncementItem } from "@/components/announcement/AnnouncementListCard";
import AnnouncementImagePlaceholder from "@/components/announcement/AnnouncementImagePlaceholder";
import SearchAndFilterBar from "@/components/announcement/SearchAndFilterBar";
import Pagination from "@/components/page/Pagination";
import "@/styles/announcement/common.css";
import "@/styles/announcement/cards.css";
import "@/styles/announcement/animated-list.css";
import "@/styles/tables/Pagination.css";
import {
  readAnnouncementFavoriteIds,
  upsertAnnouncementFavoriteSlugs,
  writeAnnouncementFavoriteIds,
} from "@/lib/announcementFavorites";
import { useUserAuth } from "@/hooks/useUserAuth";
import { type FilterState } from "@/hooks/useAnnouncementFilters";
import { announcementFiltersToQueryExtras } from "@/utils/announcementListQuery";
import { announcementService } from "@/services/announcementService";
import { toApiAssetUrl } from "@/lib/apiAsset";
import type {
  AnnouncementApiCategory,
  AnnouncementListItem as AnnouncementListItemDto,
  AnnouncementSortField,
  SortOrder,
} from "@/types/announcement";

const EQUIPMENT_SUBCATEGORIES = new Set([
  'balls',
  'tables',
  'cues',
  'chalk',
  'cases',
  'gloves',
  'accessories',
  'furniture',
]);

const SUBCATEGORY_LABELS: Record<string, string> = {
  balls: "Шары",
  tables: "Столы",
  cues: "Кии",
  // chalk: "Мел",
  // cases: "Кейсы",
  // gloves: "Перчатки",
  accessories: "Аксессуары",
  furniture: "Мебель",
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
    return `Оборудование / ${getSubcategoryLabel(String(item.subcategory ?? ""))}`;
  }

  const cat = resolveCategoryStr(item.category);
  if (cat === "coach" || item.subcategory === "coach") return "Услуги / Тренер";
  if (cat === "master" || item.subcategory === "master") return "Услуги / Мастер";
  return `Услуги / ${getSubcategoryLabel(String(item.subcategory ?? ""))}`;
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
  const cat = resolveCategoryStr(item.category);
  if (cat === "coach" || item.subcategory === "coach") return "coach";
  if (cat === "master" || item.subcategory === "master") return "master";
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

function getBackendCategory(filters: FilterState): AnnouncementApiCategory | undefined {
  if (filters.category === "equipment") return "equipment";
  if (filters.category === "coach") return "coach";
  if (filters.category === "master") return "master";
  return undefined;
}

/** Для equipment — подкатегория; для coach/master в query не передаём (фильтр только category). */
function getBackendSubcategory(filters: FilterState): string | undefined {
  if (filters.category !== "equipment") return undefined;
  return filters.subcategory.trim() || undefined;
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
  const { userId } = useUserAuth();
  const [viewMode, setViewMode] = useState<"cards" | "list">("cards");
  const [announcements, setAnnouncements] = useState<AnnouncementItem[]>([]);
  const [favoriteIds, setFavoriteIds] = useState<number[]>([]);
  const [favoritesHydrated, setFavoritesHydrated] = useState(false);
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
    size: "",
    slabThickness: "",
    tableFurnitureType: "",
    cueCut: "",
    composition: "",
    accessoryType: "",
    furnitureKind: "",
    experience: "",
    qualification: "",
    studentSkillLevel: "",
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
    setFavoriteIds(readAnnouncementFavoriteIds(userId));
    setFavoritesHydrated(true);
  }, [userId]);

  useEffect(() => {
    let cancelled = false;
    async function bootstrapAnnouncements() {
      setIsLoading(true);
      try {
        const response = await announcementService.getAll({
          page,
          limit: 10,
          status: "active",
          search: filters.search.trim() || undefined,
          city: filters.city || undefined,
          category: getBackendCategory(filters),
          subcategory: getBackendSubcategory(filters),
          condition:
            filters.category === "equipment"
              ? getConditionFilter(filters.condition)
              : undefined,
          priceType: (filters.priceType as "fixed" | "negotiable" | "hourly") || undefined,
          priceMin: parseOptionalNumber(filters.priceMin),
          priceMax: parseOptionalNumber(filters.priceMax),
          ...getBackendSort(filters.sortBy),
          ...announcementFiltersToQueryExtras(filters),
        });

        if (!cancelled) {
          const normalized = response.data
            .map(normalizeAnnouncementListItem)
            .filter((item) => item.id > 0);
          upsertAnnouncementFavoriteSlugs(userId, normalized);
          setAnnouncements(normalized);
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
  }, [page, filters, userId]);

  useEffect(() => {
    if (!favoritesHydrated || userId == null) return;
    writeAnnouncementFavoriteIds(userId, favoriteIds);
  }, [favoriteIds, favoritesHydrated, userId]);

  const handleFiltersChange = useCallback((newFilters: FilterState) => {
    setFilters((current) => {
      if (areFiltersEqual(current, newFilters)) {
        return current;
      }
      setPage(1);
      return newFilters;
    });
  }, []);

  function toggleFavorite(id: number, slug?: string) {
    if (userId == null) return;
    upsertAnnouncementFavoriteSlugs(userId, [{ id, slug }]);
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
                        showFavoriteButton={userId != null}
                        isFavorite={favoriteIds.includes(item.id)}
                        onToggleFavorite={toggleFavorite}
                      />
                    </div>
                  ))}
                </div>
              ) : (
                <div className="announcement-page__list-view">
                  {announcements.map((item) => {
                    const listThumbSrc = toApiAssetUrl(item.imageUrl);
                    return (
                    <div key={item.id} className="announcement-card-horizontal">
                      {userId != null ? (
                        <button
                          type="button"
                          className={`announcement-card-horizontal__favorite ${
                            favoriteIds.includes(item.id) ? "is-favorite" : ""
                          }`}
                          aria-label={
                            favoriteIds.includes(item.id)
                              ? "Убрать из избранного"
                              : "Добавить в избранное"
                          }
                          onMouseDown={(e) => {
                            e.preventDefault();
                          }}
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            toggleFavorite(item.id, item.slug);
                          }}
                        >
                          <Heart size={16} fill={favoriteIds.includes(item.id) ? "currentColor" : "none"} />
                        </button>
                      ) : null}
                      <Link href={`/announcement/${item.slug ?? item.id}`} className="announcement-card-horizontal__content">
                        <div className="announcement-card-horizontal__image-container">
                          {listThumbSrc ? (
                            <Image
                              className="announcement-card-horizontal__image"
                              src={listThumbSrc}
                              alt={item.title}
                              fill
                              sizes="(max-width: 768px) 100vw, 120px"
                              unoptimized
                            />
                          ) : (
                            <AnnouncementImagePlaceholder variant="horizontal" />
                          )}
                        </div>
                        <div className="announcement-card-horizontal__info">
                          <h3 className="announcement-card-horizontal__title">{item.title}</h3>
                          {item.description ? (
                            <div className="announcement-card-horizontal__description-slot">
                              <p className="announcement-card-horizontal__description">{item.description}</p>
                            </div>
                          ) : null}
                          <div className="announcement-card-horizontal__tail">
                            <div className="announcement-card-horizontal__bottom-row">
                              <div className="announcement-card-horizontal__meta">
                                <span className="announcement-card-horizontal__category">
                                  <Tag size={12} className="announcement-card-horizontal__category-icon" aria-hidden />
                                  {item.categoryLabel}
                                </span>
                                <span className="announcement-card-horizontal__location">
                                  <MapPin size={12} />
                                  {item.city}
                                </span>
                                <span className="announcement-card-horizontal__price">{item.priceLabel}</span>
                              </div>
                              <span className="announcement-card-horizontal__footer-link">Подробнее →</span>
                            </div>
                          </div>
                        </div>

                        {item.condition ? (
                          <span className="announcement-card-horizontal__status">
                            {item.condition === "used" ? "Б/У" : "Новое"}
                          </span>
                        ) : null}
                      </Link>
                    </div>
                    );
                  })}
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