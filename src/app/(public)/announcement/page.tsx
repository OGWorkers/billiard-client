"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Heart, LayoutGrid, List, Megaphone } from "lucide-react";
import AppSectionBandFresh from "@/components/layout/AppSectionBandFresh";
import AnnouncementListCard, { type AnnouncementItem } from "@/components/announcement/AnnouncementListCard";
import "@/styles/announcement/common.css";
import "@/styles/announcement/cards.css";

const announcementSeed: AnnouncementItem[] = [
  {
    id: 1,
    title: "Кий ручной работы, венский запил",
    description: "Продам кий в отличном состоянии. Подходит для русской пирамиды, аккуратное хранение.",
    categoryLabel: "Оборудование / Кий",
    city: "Алматы",
    priceLabel: "320 000 KZT",
    publishedAt: "Сегодня, 12:40",
    imageUrl: "https://picsum.photos/seed/announcement-1/800/500",
  },
  {
    id: 2,
    title: "Тренер по бильярду для новичков",
    description: "Индивидуальные занятия для начинающих, постановка стойки и базовой техники.",
    categoryLabel: "Услуги / Тренер",
    city: "Астана",
    priceLabel: "10 000 KZT / час",
    publishedAt: "Вчера, 18:15",
    imageUrl: "https://picsum.photos/seed/announcement-2/800/500",
  },
  {
    id: 3,
    title: "Перетяжка столов и ремонт луз",
    description: "Выезд мастера по городу, качественные материалы, гарантия на выполненные работы.",
    categoryLabel: "Услуги / Мастер",
    city: "Шымкент",
    priceLabel: "Договорная",
    publishedAt: "22 апреля, 09:10",
    imageUrl: "https://picsum.photos/seed/announcement-3/800/500",
  },
];
const ANNOUNCEMENT_FAVORITES_KEY = "billiard_favorite_announcements";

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
  const [searchQuery, setSearchQuery] = useState("");
  const [viewMode, setViewMode] = useState<"cards" | "list">("cards");
  const [announcements, setAnnouncements] = useState<AnnouncementItem[]>(announcementSeed);
  const [favoriteIds, setFavoriteIds] = useState<number[]>([]);
  const serverFilterOptions = {
    categories: [] as Array<{ value: string; label: string }>,
    cities: [] as Array<{ value: string; label: string }>,
    priceTypes: [] as Array<{ value: string; label: string }>,
  };

  const filtered = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return announcements;
    return announcements.filter(
      (item) => item.title.toLowerCase().includes(q) || item.description.toLowerCase().includes(q),
    );
  }, [announcements, searchQuery]);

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
    try {
      const raw = localStorage.getItem(ANNOUNCEMENT_FAVORITES_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        setFavoriteIds(
          parsed.map((value) => Number(value)).filter((value) => Number.isFinite(value) && value > 0),
        );
      }
    } catch {
      setFavoriteIds([]);
    }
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
    try {
      localStorage.setItem(ANNOUNCEMENT_FAVORITES_KEY, JSON.stringify(favoriteIds));
    } catch {
      // ignore storage issues
    }
  }, [favoriteIds]);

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
          tournamentsCount={announcements.length}
          manager={true}
          searchValue={searchQuery}
          onSearchChange={setSearchQuery}
        />

        <section className="announcement-page">
          <div className="announcement-page__controls">
            <div className="announcement-page__view-switch" role="tablist" aria-label="Режим отображения объявлений">
              <button
                type="button"
                role="tab"
                aria-selected={viewMode === "cards"}
                className={["announcement-page__view-btn", viewMode === "cards" ? "is-active" : ""].filter(Boolean).join(" ")}
                onClick={() => setViewMode("cards")}
              >
                <LayoutGrid size={14} />
                Карточки
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={viewMode === "list"}
                className={["announcement-page__view-btn", viewMode === "list" ? "is-active" : ""].filter(Boolean).join(" ")}
                onClick={() => setViewMode("list")}
              >
                <List size={14} />
                Список
              </button>
            </div>
            <div className="announcement-page__filters">
              <select className="announcement-page__filter-select" disabled aria-label="Фильтр по категории">
                <option>Категория (пусто)</option>
                {serverFilterOptions.categories.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
              <select className="announcement-page__filter-select" disabled aria-label="Фильтр по городу">
                <option>Город (пусто)</option>
                {serverFilterOptions.cities.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
              <select className="announcement-page__filter-select" disabled aria-label="Фильтр по типу цены">
                <option>Тип цены (пусто)</option>
                {serverFilterOptions.priceTypes.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
          {filtered.length === 0 ? (
            <p className="announcement-page__empty">Объявления не найдены.</p>
          ) : viewMode === "cards" ? (
            <div className="announcement-page__list">
              {filtered.map((item) => (
                <AnnouncementListCard
                  key={item.id}
                  item={item}
                  isFavorite={favoriteIds.includes(item.id)}
                  onToggleFavorite={toggleFavorite}
                />
              ))}
            </div>
          ) : (
            <div className="announcement-table">
              {filtered.map((item) => (
                <div key={item.id} className="announcement-table__row">
                  <Link href={`/announcement/${item.id}`} className="announcement-table__row-link">
                    <div className="announcement-table__thumb-wrap">
                      <Image
                        className="announcement-table__thumb"
                        src={item.imageUrl || `https://picsum.photos/seed/announcement-${item.id}/320/220`}
                        alt={item.title}
                        width={96}
                        height={64}
                        unoptimized
                      />
                    </div>
                    <div className="announcement-table__main">
                      <p className="announcement-table__title">{item.title}</p>
                      <p className="announcement-table__desc">{item.description}</p>
                    </div>
                    <p className="announcement-table__meta">{item.categoryLabel}</p>
                    <p className="announcement-table__meta">{item.city}</p>
                    <p className="announcement-table__price">{item.priceLabel}</p>
                    <p className="announcement-table__meta">{item.publishedAt}</p>
                  </Link>
                  <button
                    type="button"
                    className={`announcement-table__favorite ${favoriteIds.includes(item.id) ? "is-active" : ""}`}
                    aria-label={favoriteIds.includes(item.id) ? "Убрать из избранного" : "Добавить в избранное"}
                    aria-pressed={favoriteIds.includes(item.id)}
                    onClick={() => toggleFavorite(item.id)}
                  >
                    <Heart size={17} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
