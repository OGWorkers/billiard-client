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
import { clubService } from "@/services/clubService";
import { api } from "@/lib/api";
import type { Tournament, TournamentApplication } from "@/types/tournament";
import type { User } from "@/types/user";
import ProfileHeaderBlock from "./ProfileHeaderBlock";
import "./profile.css";
import "@/styles/announcement/cards.css";
import "@/styles/application/cards.css";
import {
  ANNOUNCEMENT_FAVORITES_KEY,
  readAnnouncementFavoriteIds,
  toggleAnnouncementFavoriteId,
  writeAnnouncementFavoriteIds,
} from "@/lib/announcementFavorites";
import { ANNOUNCEMENT_LIST_SEED } from "@/data/announcementSeed";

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

/** Добавляет демо-карточки из seed для id в избранном, если их нет в ответе API (иначе вкладка «Избранное» пустая). */
function mergeSeedFavoritesIntoCatalog(
  apiItems: ProfileAnnouncementItem[],
  favoriteIds: number[],
): ProfileAnnouncementItem[] {
  const idSet = new Set(apiItems.map((item) => item.id));
  const merged = [...apiItems];
  for (const id of favoriteIds) {
    if (idSet.has(id)) continue;
    const seedRow = ANNOUNCEMENT_LIST_SEED.find((row) => row.id === id);
    if (!seedRow) continue;
    merged.push(normalizeAnnouncementListItem(seedRow as RawAnnouncementData));
    idSet.add(id);
  }
  return merged;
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
  { key: "points", header: "Рейтинг", render: (row) => row.points, className: "player-profile__rating-col--number" },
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
  const [myApplications, setMyApplications] = useState<TournamentApplication[]>([]);
  const [applicationsLoading, setApplicationsLoading] = useState(false);
  const [applicationTournamentNames, setApplicationTournamentNames] = useState<Record<number, string>>({});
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
  const tabParam = searchParams.get("tab");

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
      return;
    }
    if (tabParam === "profile") {
      setActivePageTab("profile");
      return;
    }
    if (!tabParam) {
      setActivePageTab("profile");
    }
  }, [tabParam, showAnnouncementsTab, showFavoritesTab, showApplicationsTab]);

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

    async function loadApplications() {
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
        uniqueIds.forEach((id, i) => {
          if (results[i]?.title) nameMap[id] = results[i]!.title;
        });
        setApplicationTournamentNames(nameMap);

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
          setLegalStatusNotifications([]);
        }
      } finally {
        if (!cancelled) setApplicationsLoading(false);
      }
    }

    void loadApplications();
    return () => { cancelled = true; };
  }, [activePageTab, showApplicationsTab]);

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
    let cancelled = false;

    async function loadAnnouncementCatalog() {
      const favoriteIds = readAnnouncementFavoriteIds();
      const seedCatalog = ANNOUNCEMENT_LIST_SEED.map(normalizeAnnouncementListItem).filter(
        (item: AnnouncementItem) => item.id > 0,
      );

      try {
        const response = await fetch("/api/announcements", {
          method: "GET",
          cache: "no-store",
        });
        if (!response.ok) {
          if (!cancelled) {
            setAnnouncementCatalog(mergeSeedFavoritesIntoCatalog(seedCatalog, favoriteIds));
          }
          return;
        }
        const payload = await response.json();
        const rows = (Array.isArray(payload)
          ? payload
          : Array.isArray(payload?.items)
            ? payload.items
            : []) as RawAnnouncementData[]; // Кастим к нашему интерфейсу
        const normalized = rows
          .map(normalizeAnnouncementListItem)
          .filter((item: AnnouncementItem) => item.id > 0);

        if (!cancelled) {
          setAnnouncementCatalog(mergeSeedFavoritesIntoCatalog(normalized, favoriteIds));
        }
      } catch {
        if (!cancelled) {
          setAnnouncementCatalog(mergeSeedFavoritesIntoCatalog(seedCatalog, favoriteIds));
        }
      }
    }

    void loadAnnouncementCatalog();
    return () => {
      cancelled = true;
    };
  }, []);

  const profileAnnouncements = announcementCatalog.filter(
    (item) => item.ownerId === null || item.ownerId === player.id,
  );

  const activeAnnouncements = profileAnnouncements.filter((item) => item.isActive);
  const inactiveAnnouncements = profileAnnouncements.filter((item) => !item.isActive);

  const visibleAnnouncements =
    activeAnnouncementTab === "active" ? activeAnnouncements : inactiveAnnouncements;

  const favoriteAnnouncements = mergeSeedFavoritesIntoCatalog(
    announcementCatalog,
    favoriteAnnouncementIds,
  ).filter((item) => favoriteAnnouncementIds.includes(item.id));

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
                      href={`/club/${club.id}`}
                      className="player-profile__club-card"
                    >
                      <div className="player-profile__club-card-avatar-wrap">
                        {/* Исправлено: замена img на Image */}
                        <Image
                          className="player-profile__club-card-avatar"
                          src={club.photoUrl || `https://picsum.photos/seed/avatar-${club.id + 1}/640/640`}
                          alt={club.name}
                          width={64}
                          height={64}
                          unoptimized // Т.к. используются внешние рандомные ссылкиpicsum.photos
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
          <div className="profile-applications-list">
            {applicationsLoading ? (
              <LoadingSkeleton lines={4} />
            ) : myApplications.length === 0 && legalStatusNotifications.length === 0 ? (
              <p className="profile-page__status">Заявок пока нет.</p>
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
                  return (
                    <article key={`legal-status-${notification.id}`} className="application-card">
                      <div className="application-card__result-head">
                        <h3 className="application-card__title">Смена статуса на юридическое лицо</h3>
                        <span className={`application-card__status-chip ${statusChipClass}`}>
                          {statusText}
                        </span>
                      </div>
                      <p className="application-card__text">
                        Сообщение от администрации проекта: <br /> {notification.message || "Заявка обработана администратором."}
                      </p>
                    </article>
                  );
                })}

                {myApplications.map((app) => (
                  <TournamentApplicationResultCard
                    key={app.id}
                    tournamentId={app.tournamentId}
                    tournamentName={applicationTournamentNames[app.tournamentId]}
                    status={app.status}
                  />
                ))}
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

          {visibleAnnouncements.length > 0 ? (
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
          {favoriteAnnouncements.length > 0 ? (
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