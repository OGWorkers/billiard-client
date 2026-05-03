"use client";

/**
 * Общий UI блока профиля: аватар, ФИО, мета (пол, город, рейтинг, контакты), таблица «Рейтинги».
 * Подключает profile.css. Не отвечает за загрузку данных — получает готового User в props.
 */

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import DataTable, { type TableColumn } from "@/components/list/DataTable";
import InfoCard from "@/components/card/InfoCard";
import TournamentListTable from "@/components/list/TournamentListTable";
import LoadingSkeleton from "@/components/feedback/LoadingSkeleton";
import AnnouncementListCard, {
  type AnnouncementItem,
} from "@/components/announcement/AnnouncementListCard";
import TournamentApplicationResultCard from "@/components/application/TournamentApplicationResultCard";
import { tournamentService } from "@/services/tournamentsService";
import { useUserAuth } from "@/hooks/useUserAuth";
import ManagerInvitationsPanel from "@/components/profile/ManagerInvitationsPanel";
import { clubService } from "@/services/clubService";
import { announcementService } from "@/services/announcementService";
import { api } from "@/lib/api";
import { toApiAssetUrl } from "@/lib/apiAsset";
import type { Tournament, TournamentApplication } from "@/types/tournament";
import type {
  Announcement,
  AnnouncementListItem as AnnouncementListItemDto,
} from "@/types/announcement";
import type { User } from "@/types/user";
import ProfileHeaderBlock from "./ProfileHeaderBlock";
import "./profile.css";
import "@/styles/announcement/cards.css";
import "@/styles/application/cards.css";
import "@/styles/profile/ManagerInvitationsPanel.css";
import {
  ANNOUNCEMENT_FAVORITES_KEY,
  readAnnouncementFavoriteIds,
  toggleAnnouncementFavoriteId,
  writeAnnouncementFavoriteIds,
} from "@/lib/announcementFavorites";
import { formatApplicationProfileDate } from "@/utils/formatDate";
import { formatRatingPoints } from "@/utils/formatRating";
import { useApplicationUnread } from "@/hooks/useApplicationUnread";
import "@/styles/components/UnreadTabBadge.css";

type RatingRow = {
  system: string;
  points: number | string;
  matches: string;
  wins: string;
  winRate: string;
};

type ProfileAnnouncementItem = AnnouncementItem & {
  isActive: boolean;
  ownerId: number | null;
};

type AnnouncementTab = "active" | "inactive";
type LegalStatusDecision = "approved" | "rejected" | "pending";

type ProfileNotificationItem = {
  id: number;
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
};

interface RawAnnouncementData {
  id?: number | string;
  title?: string;
  description?: string;
  categoryLabel?: string;
  category_label?: string;
  city?: string;
  priceLabel?: string;
  price_label?: string;
  publishedAt?: string;
  published_at?: string;
  imageUrl?: string;
  image_url?: string;
  condition?: string;
  userId?: number | string;
  user_id?: number | string;
  authorId?: number | string;
  author_id?: number | string;
  ownerId?: number | string;
  owner_id?: number | string;
  status?: string;
  listing_status?: string;
  state?: string;
  publication_status?: string;
  is_active?: boolean;
}

function normalizeAnnouncementListItem(raw: RawAnnouncementData): ProfileAnnouncementItem {
  const ownerIdRaw = Number(
    raw?.userId ?? raw?.user_id ?? raw?.authorId ?? raw?.author_id ?? raw?.ownerId ?? raw?.owner_id,
  );
  const statusRaw = String(
    raw?.status ?? raw?.listing_status ?? raw?.state ?? raw?.publication_status ?? "",
  ).toLowerCase();
  const isActive =
    typeof raw?.is_active === "boolean"
      ? raw.is_active
      : statusRaw.length === 0
        ? true
        : ["active", "published", "open", "enabled", "true", "1"].includes(statusRaw);

  return {
    id: Number(raw?.id ?? 0),
    title: String(raw?.title ?? "Без названия"),
    description: String(raw?.description ?? ""),
    categoryLabel: String(
      raw?.categoryLabel ?? raw?.category_label ?? "Категория не указана",
    ),
    city: String(raw?.city ?? "Город не указан"),
    priceLabel: String(raw?.priceLabel ?? raw?.price_label ?? "Договорная"),
    publishedAt: String(raw?.publishedAt ?? raw?.published_at ?? "Только что"),
    imageUrl: raw?.imageUrl ?? raw?.image_url ?? undefined,
    condition: raw?.condition as "new" | "used" | undefined,
    isActive,
    ownerId: Number.isFinite(ownerIdRaw) ? ownerIdRaw : null,
  };
}

/** Resolves category string from both flat-string and nested-object backend formats */
function resolveCategoryStr(raw: AnnouncementListItemDto['category']): string {
  if (!raw) return '';
  if (typeof raw === 'string') return raw as string;
  if (typeof raw === 'object' && 'category' in (raw as object)) {
    return (raw as { category: string }).category;
  }
  return '';
}

const EQUIPMENT_SUBCATEGORIES = new Set(['balls', 'tables', 'cues', 'accessories', 'chalk', 'cases', 'gloves']);

function resolveProfileCategory(dto: AnnouncementListItemDto): 'equipment' | 'coach' | 'master' {
  const catStr = resolveCategoryStr(dto.category);
  if (catStr === 'equipment' || EQUIPMENT_SUBCATEGORIES.has(dto.subcategory)) return 'equipment';
  if (dto.subcategory === 'coach') return 'coach';
  return 'master';
}

function normalizeFromDto(dto: AnnouncementListItemDto, status: 'active' | 'inactive'): ProfileAnnouncementItem {
  const createdAt = new Date(dto.createdAt);
  const resolvedCategory = resolveProfileCategory(dto);
  const categoryLabel =
    resolvedCategory === 'equipment'
      ? `Оборудование / ${dto.subcategory}`
      : dto.subcategory === 'coach'
        ? 'Услуги / Тренер'
        : 'Услуги / Мастер';
  const priceLabel =
    dto.priceType === 'negotiable' || !dto.price
      ? 'Договорная'
      : dto.priceType === 'hourly'
        ? `${dto.price.toLocaleString()} ${dto.currency} / ч`
        : `${dto.price.toLocaleString()} ${dto.currency}`;
  return {
    id: dto.id,
    title: dto.title,
    description: dto.description,
    city: dto.city,
    categoryLabel,
    priceLabel,
    publishedAt: Number.isNaN(createdAt.getTime())
      ? 'Только что'
      : createdAt.toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' }),
    imageUrl: dto.previewImage ?? undefined,
    condition: dto.condition,
    category: resolvedCategory,
    subcategory: dto.subcategory,
    price_type: dto.priceType,
    price: dto.price,
    created_at: Number.isNaN(createdAt.getTime()) ? undefined : createdAt.toISOString(),
    isActive: status === 'active',
    ownerId: null,
  };
}

function normalizeFromDetail(dto: Announcement): ProfileAnnouncementItem {
  const createdAt = new Date(dto.createdAt);
  const categoryLabel =
    dto.category.category === "equipment"
      ? `Оборудование / ${dto.subcategory}`
      : dto.subcategory === "coach"
        ? "Услуги / Тренер"
        : "Услуги / Мастер";
  const priceLabel =
    dto.priceType === "negotiable" || !dto.price
      ? "Договорная"
      : dto.priceType === "hourly"
        ? `${dto.price.toLocaleString()} ${dto.currency} / ч`
        : `${dto.price.toLocaleString()} ${dto.currency}`;

  return {
    id: dto.id,
    title: dto.title,
    description: dto.description,
    city: dto.city,
    categoryLabel,
    priceLabel,
    publishedAt: Number.isNaN(createdAt.getTime())
      ? "Только что"
      : createdAt.toLocaleDateString("ru-RU", { day: "numeric", month: "short" }),
    imageUrl: dto.images[0] ?? undefined,
    condition: dto.condition,
    category:
      dto.category.category === "equipment"
        ? "equipment"
        : dto.subcategory === "coach"
          ? "coach"
          : "master",
    subcategory: dto.subcategory,
    price_type: dto.priceType,
    price: dto.price,
    created_at: Number.isNaN(createdAt.getTime()) ? undefined : createdAt.toISOString(),
    isActive: dto.status === "active",
    ownerId: dto.seller?.id ?? null,
  };
}

function formatFullName(u: User): string {
  return [u.lastName, u.firstName, u.middleName].filter(Boolean).join(" ");
}

function normalizeNotification(raw: Record<string, unknown>): ProfileNotificationItem {
  const idRaw = Number(raw.id ?? raw.ID ?? 0);
  return {
    id: Number.isFinite(idRaw) ? idRaw : 0,
    title: String(raw.title ?? raw.Title ?? ""),
    message: String(raw.message ?? raw.Message ?? ""),
    isRead: Boolean(raw.isRead ?? raw.IsRead ?? false),
    createdAt: String(raw.createdAt ?? raw.CreatedAt ?? ""),
  };
}

/** Дата уведомления для строки внизу карточки (ISO с бэка). */
function resolveLegalDecision(notification: ProfileNotificationItem): LegalStatusDecision {
  const title = notification.title.toLowerCase();
  if (title.includes("одобрена")) return "approved";
  if (title.includes("отклонена")) return "rejected";
  return "pending";
}

function isLegalStatusNotification(notification: ProfileNotificationItem): boolean {
  const title = notification.title.toLowerCase();
  return title.includes("заявка одобрена") || title.includes("заявка отклонена");
}

const ratingColumns: Array<TableColumn<RatingRow>> = [
  { key: "system", header: "Система", render: (row) => row.system },
  {
    key: "points",
    header: "Рейтинг",
    render: (row) =>
      formatRatingPoints(typeof row.points === "number" ? row.points : Number(row.points)),
    className: "player-profile__rating-col--number",
  },
  { key: "matches", header: "Матчи", render: (row) => row.matches, className: "player-profile__rating-col--number" },
  { key: "wins", header: "Победы", render: (row) => row.wins, className: "player-profile__rating-col--number" },
  { key: "winRate", header: "Win rate", render: (row) => row.winRate, className: "player-profile__rating-col--accent" },
];

export default function ProfileBody({
  player,
  showEditProfileButton = false,
}: {
  player: User;
  showEditProfileButton?: boolean;
}) {
  const { user: authUser } = useUserAuth();
  const isOwnProfile = authUser != null && authUser.id === player.id;
  const searchParams = useSearchParams();
  const [activePageTab, setActivePageTab] = useState<"profile" | "applications" | "announcements" | "favorites">("profile");
  const [activeTournamentTab, setActiveTournamentTab] = useState<"participating" | "mine">("participating");
  const [activeAnnouncementTab, setActiveAnnouncementTab] = useState<AnnouncementTab>("active");
  const [playerTournaments, setPlayerTournaments] = useState<Tournament[]>([]);
  const [managedTournaments, setManagedTournaments] = useState<Tournament[]>([]);
  const [tournamentsLoading, setTournamentsLoading] = useState(true);
  const [managedTournamentsLoading, setManagedTournamentsLoading] = useState(false);
  const [tournamentsError, setTournamentsError] = useState<string | null>(null);
  const [managedTournamentsError, setManagedTournamentsError] = useState<string | null>(null);
  const [favoriteAnnouncementIds, setFavoriteAnnouncementIds] = useState<number[]>([]);
  const [announcementCatalog, setAnnouncementCatalog] = useState<ProfileAnnouncementItem[]>([]);
  const [myActiveAnnouncements, setMyActiveAnnouncements] = useState<ProfileAnnouncementItem[]>([]);
  const [myInactiveAnnouncements, setMyInactiveAnnouncements] = useState<ProfileAnnouncementItem[]>([]);
  const [myAnnouncementsLoading, setMyAnnouncementsLoading] = useState(false);
  const [favoritesLoading, setFavoritesLoading] = useState(false);
  const [myApplications, setMyApplications] = useState<TournamentApplication[]>([]);
  const [applicationsLoading, setApplicationsLoading] = useState(false);
  const [applicationTournamentNames, setApplicationTournamentNames] = useState<Record<number, string>>({});
  const [applicationTournamentSlugs, setApplicationTournamentSlugs] = useState<Record<number, string>>({});
  const [legalStatusNotifications, setLegalStatusNotifications] = useState<ProfileNotificationItem[]>([]);

  const refreshFavoriteAnnouncementIds = useCallback(() => {
    setFavoriteAnnouncementIds(readAnnouncementFavoriteIds());
  }, []);

  const handleToggleAnnouncementFavorite = useCallback((id: number) => {
    setFavoriteAnnouncementIds((prev) => {
      const next = toggleAnnouncementFavoriteId(prev, id);
      writeAnnouncementFavoriteIds(next);
      return next;
    });
  }, []);

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      setTournamentsLoading(true);
      setTournamentsError(null);

      try {
        const tournaments = await tournamentService.getByParticipantId(player.id);
        if (!cancelled) setPlayerTournaments(tournaments);
      } catch {
        if (!cancelled) {
          setPlayerTournaments([]);
          setTournamentsError("Не удалось загрузить турниры игрока.");
        }
      } finally {
        if (!cancelled) setTournamentsLoading(false);
      }
    };


    void load();
    return () => {
      cancelled = true;
    };
  }, [player.id]);

  const ratingRows: RatingRow[] = (player.ratings ?? []).map((r) => {
    return {
      system: r.category,
      points: r.rating,
      matches: String(r.matchesPlayed),
      wins: String(r.wins),
      winRate: `${r.winsProcent}%`,
    };
  });

  const hasPlayerTournaments = playerTournaments.length > 0;
  const hasManagedTournaments = managedTournaments.length > 0;
  const fullName = formatFullName(player);
  const totalMatches = (player.ratings ?? []).reduce((sum, rating) => sum + rating.matchesPlayed, 0);
  const totalWins = (player.ratings ?? []).reduce((sum, rating) => sum + rating.wins, 0);
  const ratingsCount = ratingRows.length;
  const isJuridicalProfile = player.type === "juridical";
  const showAnnouncementsTab = isJuridicalProfile;
  const showFavoritesTab = showEditProfileButton;
  const showApplicationsTab = showEditProfileButton;
  const showCreatedTournamentsTab = isJuridicalProfile;
  const {
    applicationsTabUnreadCount,
    refresh: refreshApplicationsUnread,
    markMyApplicationsSeen,
    markManagerInvitationsSeen,
  } = useApplicationUnread(showApplicationsTab);
  const tabParam = searchParams.get("tab");
  const announcementTabParam = searchParams.get("announcementTab");

  useEffect(() => {
    if (tabParam === "favorites" && showFavoritesTab) {
      setActivePageTab("favorites");
      return;
    }
    if (tabParam === "applications" && showApplicationsTab) {
      setActivePageTab("applications");
      return;
    }
    if (tabParam === "announcements" && showAnnouncementsTab) {
      setActivePageTab("announcements");
      if (announcementTabParam === "inactive") setActiveAnnouncementTab("inactive");
      else setActiveAnnouncementTab("active");
      return;
    }
    if (tabParam === "profile") {
      setActivePageTab("profile");
      return;
    }
    if (!tabParam) {
      setActivePageTab("profile");
    }
  }, [tabParam, announcementTabParam, showAnnouncementsTab, showFavoritesTab, showApplicationsTab]);

  useEffect(() => {
    if (activeTournamentTab !== "mine") return;

    let cancelled = false;

    async function loadManagedTournaments() {
      setManagedTournamentsLoading(true);
      setManagedTournamentsError(null);
      try {
        const managerClubs = await clubService.getAll(player.id);
        const managerClubIds = managerClubs.map((club) => club.id).filter((id) => Number.isFinite(id));

        if (managerClubIds.length === 0) {
          if (!cancelled) setManagedTournaments([]);
          return;
        }

        const groupedTournaments = await Promise.all(
          managerClubIds.map((clubId) => tournamentService.getAll(clubId)),
        );
        const merged = groupedTournaments.flat();
        const uniqueById = Array.from(new Map(merged.map((tournament) => [tournament.id, tournament])).values());
        if (!cancelled) setManagedTournaments(uniqueById);
      } catch {
        if (!cancelled) {
          // На временных ошибках показываем пустой список без падения вкладки.
          setManagedTournaments([]);
          setManagedTournamentsError(null);
        }
      } finally {
        if (!cancelled) setManagedTournamentsLoading(false);
      }
    }

    void loadManagedTournaments();
    return () => {
      cancelled = true;
    };
  }, [activeTournamentTab, player.id]);

  useEffect(() => {
    if (activePageTab !== "applications" || !showApplicationsTab) return;

    let cancelled = false;

    void (async () => {
      setApplicationsLoading(true);
      try {
        const [data, notificationsRes] = await Promise.all([
          tournamentService.getApplicationsByUser(),
          api.get<Record<string, unknown> | Record<string, unknown>[]>("/notifications"),
        ]);
        if (cancelled) return;
        setMyApplications(data);

        const uniqueIds = [...new Set(data.map((a) => a.tournamentId))];
        const results = await Promise.all(uniqueIds.map((id) => tournamentService.getById(id)));
        if (cancelled) return;
        const nameMap: Record<number, string> = {};
        const slugMap: Record<number, string> = {};
        uniqueIds.forEach((id, i) => {
          if (results[i]?.title) nameMap[id] = results[i]!.title;
          if (results[i]?.slug) slugMap[id] = results[i]!.slug;
        });
        setApplicationTournamentNames(nameMap);
        setApplicationTournamentSlugs(slugMap);

        const notificationsPayload = notificationsRes.data;
        const rows = (Array.isArray(notificationsPayload)
          ? notificationsPayload
          : Array.isArray(notificationsPayload?.items)
            ? notificationsPayload.items
            : []) as Record<string, unknown>[];

        const legalItems = rows
          .map(normalizeNotification)
          .filter((item) => item.id > 0)
          .filter(isLegalStatusNotification)
          .sort(
            (a, b) =>
              new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime(),
          );

        setLegalStatusNotifications(legalItems);
      } catch {
        if (!cancelled) {
          setMyApplications([]);
          setApplicationTournamentSlugs({});
          setLegalStatusNotifications([]);
        }
      } finally {
        if (!cancelled) setApplicationsLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [activePageTab, showApplicationsTab]);

  useEffect(() => {
    if (activePageTab !== "applications" || !showApplicationsTab) return;
    let cancelled = false;
    void (async () => {
      try {
        await Promise.all([markMyApplicationsSeen(), markManagerInvitationsSeen()]);
      } catch {
        /* 401/сеть — обновим сводку с сервера */
      }
      if (!cancelled) await refreshApplicationsUnread();
    })();
    return () => {
      cancelled = true;
    };
  }, [
    activePageTab,
    showApplicationsTab,
    markMyApplicationsSeen,
    markManagerInvitationsSeen,
    refreshApplicationsUnread,
  ]);

  useEffect(() => {
    if (activePageTab === "favorites" && !showFavoritesTab) {
      setActivePageTab("profile");
    }
  }, [activePageTab, showFavoritesTab]);

  useEffect(() => {
    if (activePageTab === "applications" && !showApplicationsTab) {
      setActivePageTab("profile");
    }
  }, [activePageTab, showApplicationsTab]);

  useEffect(() => {
    refreshFavoriteAnnouncementIds();
  }, [refreshFavoriteAnnouncementIds]);

  useEffect(() => {
    if (activePageTab === "favorites") {
      refreshFavoriteAnnouncementIds();
    }
  }, [activePageTab, refreshFavoriteAnnouncementIds]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const onStorage = (event: StorageEvent) => {
      if (event.key === ANNOUNCEMENT_FAVORITES_KEY) {
        refreshFavoriteAnnouncementIds();
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, [refreshFavoriteAnnouncementIds]);

  useEffect(() => {
    if (activePageTab !== "favorites" || !showFavoritesTab) return;

    let cancelled = false;

    async function loadFavoriteAnnouncements() {
      const uniqueIds = Array.from(new Set(favoriteAnnouncementIds)).filter((id) => id > 0);

      if (uniqueIds.length === 0) {
        setAnnouncementCatalog([]);
        return;
      }

      setFavoritesLoading(true);
      try {
        const results = await Promise.allSettled(
          uniqueIds.map((id) => announcementService.getById(id)),
        );

        if (cancelled) return;

        const byId = new Map<number, ProfileAnnouncementItem>();
        results.forEach((result) => {
          if (result.status !== "fulfilled") return;
          const normalized = normalizeFromDetail(result.value);
          if (normalized.id > 0) {
            byId.set(normalized.id, normalized);
          }
        });

        const ordered = uniqueIds
          .map((id) => byId.get(id))
          .filter((item): item is ProfileAnnouncementItem => Boolean(item));

        setAnnouncementCatalog(ordered);
      } catch {
        if (!cancelled) {
          setAnnouncementCatalog([]);
        }
      } finally {
        if (!cancelled) setFavoritesLoading(false);
      }
    }

    void loadFavoriteAnnouncements();
    return () => {
      cancelled = true;
    };
  }, [activePageTab, showFavoritesTab, favoriteAnnouncementIds]);

  useEffect(() => {
    if (activePageTab !== "announcements" || !showAnnouncementsTab) return;
    let cancelled = false;

    async function loadMyAnnouncements() {
      setMyAnnouncementsLoading(true);
      try {
        const [activeRes, inactiveRes] = await Promise.all([
          announcementService.getMy('active'),
          announcementService.getMy('inactive'),
        ]);
        if (cancelled) return;
        setMyActiveAnnouncements(
          activeRes.data.filter((d) => d.id > 0).map((d) => normalizeFromDto(d, 'active')),
        );
        setMyInactiveAnnouncements(
          inactiveRes.data.filter((d) => d.id > 0).map((d) => normalizeFromDto(d, 'inactive')),
        );
      } catch {
        if (!cancelled) {
          setMyActiveAnnouncements([]);
          setMyInactiveAnnouncements([]);
        }
      } finally {
        if (!cancelled) setMyAnnouncementsLoading(false);
      }
    }

    void loadMyAnnouncements();
    return () => {
      cancelled = true;
    };
  }, [activePageTab, showAnnouncementsTab]);

  const visibleAnnouncements =
    activeAnnouncementTab === "active" ? myActiveAnnouncements : myInactiveAnnouncements;

  const favoriteAnnouncements = announcementCatalog.filter((item) =>
    favoriteAnnouncementIds.includes(item.id),
  );

  return (
    <section className="player-profile">
      <ProfileHeaderBlock
        player={player}
        fullName={fullName}
      />

      <div className="player-profile__tabs app-section-band__tabs" role="tablist" aria-label="Разделы профиля">
        <button
          type="button"
          role="tab"
          aria-selected={activePageTab === "profile"}
          className={`tournament-tabs__item ${activePageTab === "profile" ? "is-active" : "is-inactive"}`}
          onClick={() => setActivePageTab("profile")}
        >
          Профиль
        </button>
        {showApplicationsTab ? (
          <button
            type="button"
            role="tab"
            aria-selected={activePageTab === "applications"}
            className={`tournament-tabs__item ${activePageTab === "applications" ? "is-active" : "is-inactive"}`}
            onClick={() => setActivePageTab("applications")}
          >
            Мои заявки
            {applicationsTabUnreadCount > 0 ? (
              <span className="app-unread-tab-badge" aria-label={`Непросмотренные обновления: ${applicationsTabUnreadCount}`}>
                {applicationsTabUnreadCount > 99 ? "99+" : applicationsTabUnreadCount}
              </span>
            ) : null}
          </button>
        ) : null}
        {showAnnouncementsTab ? (
          <button
            type="button"
            role="tab"
            aria-selected={activePageTab === "announcements"}
            className={`tournament-tabs__item ${activePageTab === "announcements" ? "is-active" : "is-inactive"}`}
            onClick={() => setActivePageTab("announcements")}
          >
            Объявления
          </button>
        ) : null}
        {showFavoritesTab ? (
          <button
            type="button"
            role="tab"
            aria-selected={activePageTab === "favorites"}
            className={`tournament-tabs__item ${activePageTab === "favorites" ? "is-active" : "is-inactive"}`}
            onClick={() => setActivePageTab("favorites")}
          >
            Избранное
          </button>
        ) : null}
      </div>

      {activePageTab === "profile" ? (
      <div className="player-profile__layout">
        <div className="player-profile__tournaments-col">
          <div className="player-profile__tournaments">
            {activeTournamentTab === "participating" ? (
              tournamentsLoading ? (
                <LoadingSkeleton lines={3} />
              ) : tournamentsError ? (
                <p className="profile-page__status profile-page__status--error">{tournamentsError}</p>
              ) : (
                <TournamentListTable
                  tournaments={hasPlayerTournaments ? playerTournaments : []}
                  title="Турниры"
                  controls={showCreatedTournamentsTab ? (
                    <div className="app-section-band__tabs player-profile__tournament-tabs" role="tablist" aria-label="Фильтр турниров профиля">
                      <button
                        type="button"
                        role="tab"
                        aria-selected
                        className="tournament-tabs__item is-active"
                        onClick={() => setActiveTournamentTab("participating")}
                      >
                        Участие
                      </button>
                      {showCreatedTournamentsTab ? (
                        <button
                          type="button"
                          role="tab"
                          aria-selected={false}
                          className="tournament-tabs__item is-inactive"
                          onClick={() => setActiveTournamentTab("mine")}
                        >
                          Созданные
                        </button>
                      ) : null}
                    </div>
                  ) : undefined}
                />
              )
            ) : managedTournamentsError ? (
              <p className="profile-page__status profile-page__status--error">{managedTournamentsError}</p>
            ) : (
              <TournamentListTable
                tournaments={hasManagedTournaments ? managedTournaments : []}
                title="Турниры"
                totalLabel="Создано"
                loading={managedTournamentsLoading}
                controls={
                  <div className="app-section-band__tabs player-profile__tournament-tabs" role="tablist" aria-label="Фильтр турниров профиля">
                    <button
                      type="button"
                      role="tab"
                      aria-selected={false}
                      className="tournament-tabs__item is-inactive"
                      onClick={() => setActiveTournamentTab("participating")}
                    >
                      Участие
                    </button>
                    {showCreatedTournamentsTab ? (
                      <button
                        type="button"
                        role="tab"
                        aria-selected
                        className="tournament-tabs__item is-active"
                        onClick={() => setActiveTournamentTab("mine")}
                      >
                        Созданные
                      </button>
                    ) : null}
                  </div>
                }
              />
            )}
          </div>
        </div>

        <div className="player-profile__summary-col">
            <InfoCard
              className="player-profile__rating-card"
              title={
                <>
                  <span className="player-profile__summary-head">
                    <span className="player-profile__summary-title">Сводка рейтинга</span>
                    <span className="player-profile__summary-wins">{totalWins} побед</span>
                  </span>
                  <span className="player-profile__summary-meta">
                    {ratingsCount} систем(ы) рейтинга · {totalMatches} матчей
                  </span>
                </>
              }
            >
              <DataTable
                rows={ratingRows}
                columns={ratingColumns}
                getRowKey={(row) => row.system}
                tableClassName="player-profile__table"
              />
            </InfoCard>

            <InfoCard
              title={
                <span className="player-profile__summary-head">
                  <span className="player-profile__summary-title">Клубы</span>
                  <span className="player-profile__clubs-total">
                    Клубов {(player.clubs ?? []).length}
                  </span>
                </span>
              }
              className="player-profile__clubs-card"
            >
              {player.clubs?.length ? (
                <div className="player-profile__clubs-grid">
                  {player.clubs.map((club) => (
                    <Link
                      key={club.id}
                      href={`/club/${club.slug || club.id}`}
                      className="player-profile__club-card"
                    >
                      <div className="player-profile__club-card-avatar-wrap">
                        {/* Исправлено: замена img на Image */}
                        <Image
                          className="player-profile__club-card-avatar"
                          src={toApiAssetUrl(club.photoUrl) || `https://picsum.photos/seed/avatar-${club.id + 1}/640/640`}
                          alt={club.name}
                          width={64}
                          height={64}
                          unoptimized
                        />
                      </div>
                      <div className="player-profile__club-card-body">
                        <span className="player-profile__club-card-title">{club.name}</span>
                      </div>
                    </Link>
                  ))}
                </div>
              ) : (
                <p className="profile-page__status">Игрок не состоит в клубах.</p>
              )}
            </InfoCard>
        </div>
      </div>
      ) : activePageTab === "applications" ? (
        <div className="player-profile__favorites">
          {isOwnProfile ? <ManagerInvitationsPanel /> : null}
          <div className="profile-applications-list">
            {applicationsLoading ? (
              <LoadingSkeleton lines={4} />
            ) : (
              <>
                {legalStatusNotifications.map((notification) => {
                  const decision = resolveLegalDecision(notification);
                  const statusChipClass =
                    decision === "approved"
                      ? "application-card__status-chip--approved"
                      : decision === "rejected"
                        ? "application-card__status-chip--rejected"
                        : "application-card__status-chip--pending";
                  const statusText =
                    decision === "approved"
                      ? "Одобрено"
                      : decision === "rejected"
                        ? "Отказано"
                        : "Ожидание";
                  const legalNoticeDate = formatApplicationProfileDate(notification.createdAt);
                  return (
                    <article
                      key={`legal-status-${notification.id}`}
                      className="application-card profile-legal-status-card profile-tournament-application-card"
                    >
                      <div className="profile-tournament-application-card__body profile-legal-status-card__stack">
                        <h3 className="manager-invitations-panel__card-title profile-legal-status-card__title">
                          Смена статуса на юридическое лицо
                        </h3>
                        <p className="application-card__text profile-legal-status-card__text">
                          Сообщение от администрации проекта: <br />{" "}
                          {notification.message || "Заявка обработана администратором."}
                        </p>
                        <span className={`application-card__status-chip ${statusChipClass}`}>
                          {statusText}
                        </span>
                      </div>
                      {legalNoticeDate ? (
                        <div className="profile-legal-status-card__footer profile-tournament-application-card__footer">
                          <time dateTime={notification.createdAt}>Ответ: {legalNoticeDate}</time>
                        </div>
                      ) : null}
                    </article>
                  );
                })}

                {myApplications.map((app) => (
                  <TournamentApplicationResultCard
                    key={app.id}
                    tournamentId={app.tournamentId}
                    tournamentSlug={applicationTournamentSlugs[app.tournamentId]}
                    tournamentName={applicationTournamentNames[app.tournamentId]}
                    status={app.status}
                    createdAt={app.createdAt}
                    updatedAt={app.updatedAt}
                  />
                ))}

                {myApplications.length === 0 && legalStatusNotifications.length === 0 ? (
                  <p className="profile-page__status">Нет заявок на участие в турнирах.</p>
                ) : null}
              </>
            )}
          </div>
        </div>
      ) : activePageTab === "announcements" ? (
        <div className="player-profile__favorites">
          <div
            className="app-section-band__tabs player-profile__tournament-tabs"
            role="tablist"
            aria-label="Фильтр объявлений профиля"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeAnnouncementTab === "active"}
              className={`tournament-tabs__item ${activeAnnouncementTab === "active" ? "is-active" : "is-inactive"}`}
              onClick={() => setActiveAnnouncementTab("active")}
            >
              Активные объявления
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeAnnouncementTab === "inactive"}
              className={`tournament-tabs__item ${activeAnnouncementTab === "inactive" ? "is-active" : "is-inactive"}`}
              onClick={() => setActiveAnnouncementTab("inactive")}
            >
              Неактивные объявления
            </button>
          </div>

          {myAnnouncementsLoading ? (
            <LoadingSkeleton lines={4} />
          ) : visibleAnnouncements.length > 0 ? (
            <div className="announcement-page__list">
              {visibleAnnouncements.map((item) => (
                <AnnouncementListCard
                  key={item.id}
                  item={item}
                  isFavorite={favoriteAnnouncementIds.includes(item.id)}
                  onToggleFavorite={handleToggleAnnouncementFavorite}
                />
              ))}
            </div>
          ) : (
            <div className="player-profile__tab-empty">
              <p className="profile-page__status">
                {activeAnnouncementTab === "active"
                  ? "Активных объявлений пока нет."
                  : "Неактивных объявлений пока нет."}
              </p>
            </div>
          )}
        </div>
      ) : activePageTab === "favorites" ? (
        <div className="player-profile__favorites">
          {favoritesLoading ? (
            <LoadingSkeleton lines={4} />
          ) : favoriteAnnouncements.length > 0 ? (
            <div className="announcement-page__list">
              {favoriteAnnouncements.map((item) => (
                <AnnouncementListCard
                  key={item.id}
                  item={item}
                  isFavorite
                  onToggleFavorite={handleToggleAnnouncementFavorite}
                />
              ))}
            </div>
          ) : (
            <div className="player-profile__tab-empty">
              <p className="profile-page__status">
                В избранном пока пусто. Нажмите на сердечко в объявлениях.
              </p>
              <Link className="player-profile__favorites-link" href="/announcement">
                Перейти к объявлениям
              </Link>
            </div>
          )}
        </div>
      ) : null}
    </section>
  );
}