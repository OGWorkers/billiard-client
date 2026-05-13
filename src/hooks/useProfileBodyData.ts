"use client";

import { useCallback, useEffect, useState } from "react";
import {
  getAnnouncementFavoritesStorageKey,
  readAnnouncementFavoriteIds,
  resolveAnnouncementFavoriteRefs,
  removeAnnouncementFavoriteSlugs,
  toggleAnnouncementFavoriteId,
  upsertAnnouncementFavoriteSlugs,
  writeAnnouncementFavoriteIds,
} from "@/lib/announcementFavorites";
import {
  loadApplicationsTabBundle,
  loadFavoriteAnnouncementsByIds,
  loadManagedTournamentsMerged,
  loadMyAnnouncementsLists,
  loadParticipantTournaments,
} from "@/services/profileBodyLoaders";
import type { Tournament, TournamentApplication } from "@/types/tournament";
import { useApplicationUnread } from "@/hooks/useApplicationUnread";
import { useUserAuth } from "@/hooks/useUserAuth";
import type { ProfileAnnouncementItem, ProfileNotificationItem } from "@/services/profileBodyMapper";
import type { ProfilePageTab, TournamentSubTab } from "@/hooks/useProfileBodyTabs";

const ERR_PARTICIPANT_TOURNAMENTS = "Не удалось загрузить турниры игрока.";
const ERR_MANAGED_TOURNAMENTS = "Не удалось загрузить созданные турниры.";
const ERR_APPLICATIONS = "Не удалось загрузить заявки.";
const ERR_FAVORITES = "Не удалось загрузить избранные объявления.";
const ERR_MY_ANNOUNCEMENTS = "Не удалось загрузить объявления.";

type Params = {
  playerId: number;
  activePageTab: ProfilePageTab;
  activeTournamentTab: TournamentSubTab;
  showApplicationsTab: boolean;
  showFavoritesTab: boolean;
  showAnnouncementsTab: boolean;
};

export function useProfileBodyData({
  playerId,
  activePageTab,
  activeTournamentTab,
  showApplicationsTab,
  showFavoritesTab,
  showAnnouncementsTab,
}: Params) {
  const { userId, initialized, hasToken } = useUserAuth();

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
  const [myAnnouncementsError, setMyAnnouncementsError] = useState<string | null>(null);
  const [favoritesLoading, setFavoritesLoading] = useState(false);
  const [favoritesError, setFavoritesError] = useState<string | null>(null);

  const [myApplications, setMyApplications] = useState<TournamentApplication[]>([]);
  const [applicationsLoading, setApplicationsLoading] = useState(false);
  const [applicationsError, setApplicationsError] = useState<string | null>(null);
  const [applicationTournamentNames, setApplicationTournamentNames] = useState<Record<number, string>>(
    {},
  );
  const [applicationTournamentSlugs, setApplicationTournamentSlugs] = useState<Record<number, string>>(
    {},
  );
  const [legalStatusNotifications, setLegalStatusNotifications] = useState<ProfileNotificationItem[]>(
    [],
  );

  const {
    applicationsTabUnreadCount,
    refresh: refreshApplicationsUnread,
    markMyApplicationsSeen,
    markManagerInvitationsSeen,
  } = useApplicationUnread(showApplicationsTab && initialized && hasToken);

  const refreshFavoriteAnnouncementIds = useCallback(() => {
    setFavoriteAnnouncementIds(readAnnouncementFavoriteIds(userId));
  }, [userId]);

  const handleToggleAnnouncementFavorite = useCallback(
    (id: number, slug?: string) => {
      if (userId == null) return;
      upsertAnnouncementFavoriteSlugs(userId, [{ id, slug }]);
      setFavoriteAnnouncementIds((prev) => {
        const next = toggleAnnouncementFavoriteId(prev, id);
        writeAnnouncementFavoriteIds(userId, next);
        return next;
      });
    },
    [userId],
  );

  const refreshMyAnnouncements = useCallback(async () => {
    setMyAnnouncementsLoading(true);
    setMyAnnouncementsError(null);
    try {
      const { active, inactive } = await loadMyAnnouncementsLists();
      upsertAnnouncementFavoriteSlugs(userId, [...active, ...inactive]);
      setMyActiveAnnouncements(active);
      setMyInactiveAnnouncements(inactive);
    } catch {
      setMyActiveAnnouncements([]);
      setMyInactiveAnnouncements([]);
      setMyAnnouncementsError(ERR_MY_ANNOUNCEMENTS);
    } finally {
      setMyAnnouncementsLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      setTournamentsLoading(true);
      setTournamentsError(null);
      try {
        const tournaments = await loadParticipantTournaments(playerId);
        if (!cancelled) setPlayerTournaments(tournaments);
      } catch {
        if (!cancelled) {
          setPlayerTournaments([]);
          setTournamentsError(ERR_PARTICIPANT_TOURNAMENTS);
        }
      } finally {
        if (!cancelled) setTournamentsLoading(false);
      }
    };
    void load();
    return () => {
      cancelled = true;
    };
  }, [playerId]);

  useEffect(() => {
    if (activeTournamentTab !== "mine") return;
    let cancelled = false;
    const load = async () => {
      setManagedTournamentsLoading(true);
      setManagedTournamentsError(null);
      try {
        const merged = await loadManagedTournamentsMerged(playerId);
        if (!cancelled) setManagedTournaments(merged);
      } catch {
        if (!cancelled) {
          setManagedTournaments([]);
          setManagedTournamentsError(ERR_MANAGED_TOURNAMENTS);
        }
      } finally {
        if (!cancelled) setManagedTournamentsLoading(false);
      }
    };
    void load();
    return () => {
      cancelled = true;
    };
  }, [activeTournamentTab, playerId]);

  useEffect(() => {
    if (activePageTab !== "applications" || !showApplicationsTab) return;
    let cancelled = false;
    void (async () => {
      setApplicationsLoading(true);
      setApplicationsError(null);
      try {
        const bundle = await loadApplicationsTabBundle();
        if (cancelled) return;
        setMyApplications(bundle.applications);
        setApplicationTournamentNames(bundle.tournamentNames);
        setApplicationTournamentSlugs(bundle.tournamentSlugs);
        setLegalStatusNotifications(bundle.legalNotifications);
      } catch {
        if (!cancelled) {
          setMyApplications([]);
          setApplicationTournamentSlugs({});
          setApplicationTournamentNames({});
          setLegalStatusNotifications([]);
          setApplicationsError(ERR_APPLICATIONS);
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
      } catch {}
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
    refreshFavoriteAnnouncementIds();
  }, [refreshFavoriteAnnouncementIds]);

  useEffect(() => {
    if (activePageTab === "favorites") {
      refreshFavoriteAnnouncementIds();
    }
  }, [activePageTab, refreshFavoriteAnnouncementIds]);

  useEffect(() => {
    if (typeof window === "undefined" || userId == null) return;
    const key = getAnnouncementFavoritesStorageKey(userId);
    const onStorage = (event: StorageEvent) => {
      if (event.key === key) {
        refreshFavoriteAnnouncementIds();
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, [userId, refreshFavoriteAnnouncementIds]);

  useEffect(() => {
    if (activePageTab !== "favorites" || !showFavoritesTab) return;
    let cancelled = false;
    const load = async () => {
      const uniqueIds = Array.from(new Set(favoriteAnnouncementIds)).filter((id) => id > 0);
      if (uniqueIds.length === 0) {
        setAnnouncementCatalog([]);
        setFavoritesError(null);
        return;
      }
      setFavoritesLoading(true);
      setFavoritesError(null);
      try {
        const { items, missingIds } = await loadFavoriteAnnouncementsByIds(
          resolveAnnouncementFavoriteRefs(userId, uniqueIds),
        );
        if (cancelled) return;

        if (missingIds.length > 0 && userId != null) {
          const nextIds = uniqueIds.filter((id) => !missingIds.includes(id));
          removeAnnouncementFavoriteSlugs(userId, missingIds);
          writeAnnouncementFavoriteIds(userId, nextIds);
          setFavoriteAnnouncementIds(nextIds);
        }

        upsertAnnouncementFavoriteSlugs(userId, items);
        setAnnouncementCatalog(items);
      } catch {
        if (!cancelled) {
          setAnnouncementCatalog([]);
          setFavoritesError(ERR_FAVORITES);
        }
      } finally {
        if (!cancelled) setFavoritesLoading(false);
      }
    };
    void load();
    return () => {
      cancelled = true;
    };
  }, [activePageTab, showFavoritesTab, favoriteAnnouncementIds, userId]);

  useEffect(() => {
    if (activePageTab !== "announcements" || !showAnnouncementsTab) return;
    let cancelled = false;
    const load = async () => {
      await refreshMyAnnouncements();
      if (cancelled) return;
    };
    void load();
    return () => {
      cancelled = true;
    };
  }, [activePageTab, showAnnouncementsTab, refreshMyAnnouncements]);

  return {
    playerTournaments,
    managedTournaments,
    tournamentsLoading,
    managedTournamentsLoading,
    tournamentsError,
    managedTournamentsError,
    favoriteAnnouncementIds,
    announcementCatalog,
    myActiveAnnouncements,
    myInactiveAnnouncements,
    myAnnouncementsLoading,
    myAnnouncementsError,
    favoritesLoading,
    favoritesError,
    myApplications,
    applicationsLoading,
    applicationsError,
    applicationTournamentNames,
    applicationTournamentSlugs,
    legalStatusNotifications,
    applicationsTabUnreadCount,
    refreshFavoriteAnnouncementIds,
    refreshMyAnnouncements,
    handleToggleAnnouncementFavorite,
  };
}
