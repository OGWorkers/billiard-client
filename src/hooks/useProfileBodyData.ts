"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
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
  loadManagedTournamentsPage,
  loadMyAnnouncementsLists,
  loadParticipantTournamentsPage,
} from "@/services/profileBodyLoaders";
import type { TournamentApplication, TournamentListItem } from "@/types/tournament";
import type { ClubApplication } from "@/types/club";
import type { JuridicalApplication } from "@/types/subscription";
import type { ManagerInvitation } from "@/types/managerInvitation";
import { useApplicationUnread } from "@/hooks/useApplicationUnread";
import { useUserAuth } from "@/hooks/useUserAuth";
import type { ProfileAnnouncementItem, ProfileNotificationItem } from "@/services/profileBodyMapper";
import { buildApplicationProfileFeed } from "@/services/profileBodyMapper";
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

  const [playerTournaments, setPlayerTournaments] = useState<TournamentListItem[]>([]);
  const [playerTournamentsPage, setPlayerTournamentsPage] = useState(1);
  const [playerTournamentsTotal, setPlayerTournamentsTotal] = useState(0);
  const [playerTournamentsTotalPages, setPlayerTournamentsTotalPages] = useState(1);
  const [tournamentsLoading, setTournamentsLoading] = useState(true);
  const [tournamentsError, setTournamentsError] = useState<string | null>(null);

  const [managedTournaments, setManagedTournaments] = useState<TournamentListItem[]>([]);
  const [managedTournamentsPage, setManagedTournamentsPage] = useState(1);
  const [managedTournamentsTotal, setManagedTournamentsTotal] = useState(0);
  const [managedTournamentsTotalPages, setManagedTournamentsTotalPages] = useState(1);
  const [managedTournamentsLoading, setManagedTournamentsLoading] = useState(false);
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
  const [legalStatusNotifications, setLegalStatusNotifications] = useState<ProfileNotificationItem[]>(
    [],
  );
  const [clubStatusNotifications, setClubStatusNotifications] = useState<ProfileNotificationItem[]>(
    [],
  );
  const [clubApplication, setClubApplication] = useState<ClubApplication | null>(null);
  const [juridicalApplication, setJuridicalApplication] = useState<JuridicalApplication | null>(
    null,
  );
  const [incomingInvitations, setIncomingInvitations] = useState<ManagerInvitation[]>([]);
  const [outgoingInvitations, setOutgoingInvitations] = useState<ManagerInvitation[]>([]);

  const {
    applicationsTabUnreadCount,
    refresh: refreshApplicationsUnread,
    markMyApplicationsSeen,
    markManagerInvitationsSeen,
  } = useApplicationUnread(showApplicationsTab && initialized && hasToken);

  const acknowledgeApplicationsTabSeen = useCallback(async () => {
    try {
      await Promise.all([markMyApplicationsSeen(), markManagerInvitationsSeen()]);
      await refreshApplicationsUnread();
    } catch {}
  }, [markMyApplicationsSeen, markManagerInvitationsSeen, refreshApplicationsUnread]);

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
    setPlayerTournamentsPage(1);
    setManagedTournamentsPage(1);
  }, [activeTournamentTab, playerId]);

  useEffect(() => {
    if (activePageTab !== "profile" || activeTournamentTab !== "participating") return;

    let cancelled = false;
    const load = async () => {
      setTournamentsLoading(true);
      setTournamentsError(null);
      try {
        const response = await loadParticipantTournamentsPage(playerId, playerTournamentsPage);
        if (cancelled) return;
        setPlayerTournaments(response.data);
        setPlayerTournamentsTotal(response.meta.total);
        setPlayerTournamentsTotalPages(Math.max(response.meta.totalPages, 1));
        if (response.meta.page > response.meta.totalPages && response.meta.totalPages > 0) {
          setPlayerTournamentsPage(response.meta.totalPages);
        }
      } catch {
        if (!cancelled) {
          setPlayerTournaments([]);
          setPlayerTournamentsTotal(0);
          setPlayerTournamentsTotalPages(1);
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
  }, [activePageTab, activeTournamentTab, playerId, playerTournamentsPage]);

  useEffect(() => {
    if (activePageTab !== "profile" || activeTournamentTab !== "mine") return;

    let cancelled = false;
    const load = async () => {
      setManagedTournamentsLoading(true);
      setManagedTournamentsError(null);
      try {
        const response = await loadManagedTournamentsPage(playerId, managedTournamentsPage);
        if (cancelled) return;
        setManagedTournaments(response.data);
        setManagedTournamentsTotal(response.meta.total);
        setManagedTournamentsTotalPages(Math.max(response.meta.totalPages, 1));
        if (response.meta.page > response.meta.totalPages && response.meta.totalPages > 0) {
          setManagedTournamentsPage(response.meta.totalPages);
        }
      } catch {
        if (!cancelled) {
          setManagedTournaments([]);
          setManagedTournamentsTotal(0);
          setManagedTournamentsTotalPages(1);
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
  }, [activePageTab, activeTournamentTab, managedTournamentsPage, playerId]);

  const applyApplicationsBundle = useCallback(
    (bundle: Awaited<ReturnType<typeof loadApplicationsTabBundle>>) => {
      setMyApplications(bundle.applications);
      setLegalStatusNotifications(bundle.legalNotifications);
      setClubStatusNotifications(bundle.clubNotifications);
      setClubApplication(bundle.clubApplication);
      setJuridicalApplication(bundle.juridicalApplication);
      setIncomingInvitations(bundle.incomingInvitations);
      setOutgoingInvitations(bundle.outgoingInvitations);
    },
    [],
  );

  const reloadApplicationsTab = useCallback(async () => {
    const bundle = await loadApplicationsTabBundle();
    applyApplicationsBundle(bundle);
  }, [applyApplicationsBundle]);

  useEffect(() => {
    if (activePageTab !== "applications" || !showApplicationsTab) return;
    let cancelled = false;
    void (async () => {
      setApplicationsLoading(true);
      setApplicationsError(null);
      try {
        const bundle = await loadApplicationsTabBundle();
        if (cancelled) return;
        applyApplicationsBundle(bundle);
      } catch {
        if (!cancelled) {
          setMyApplications([]);
          setLegalStatusNotifications([]);
          setClubStatusNotifications([]);
          setClubApplication(null);
          setIncomingInvitations([]);
          setOutgoingInvitations([]);
          setApplicationsError(ERR_APPLICATIONS);
        }
      } finally {
        if (!cancelled) setApplicationsLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [activePageTab, showApplicationsTab, applyApplicationsBundle]);

  const applicationsFeed = useMemo(
    () =>
      buildApplicationProfileFeed(
        legalStatusNotifications,
        clubStatusNotifications,
        clubApplication,
        juridicalApplication,
        myApplications,
        incomingInvitations,
        outgoingInvitations,
      ),
    [
      legalStatusNotifications,
      clubStatusNotifications,
      clubApplication,
      juridicalApplication,
      myApplications,
      incomingInvitations,
      outgoingInvitations,
    ],
  );

  useEffect(() => {
    if (activePageTab !== "applications" || !showApplicationsTab) return;
    void acknowledgeApplicationsTabSeen();
  }, [activePageTab, showApplicationsTab, acknowledgeApplicationsTabSeen]);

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
    playerTournamentsPage,
    setPlayerTournamentsPage,
    playerTournamentsTotal,
    playerTournamentsTotalPages,
    managedTournaments,
    managedTournamentsPage,
    setManagedTournamentsPage,
    managedTournamentsTotal,
    managedTournamentsTotalPages,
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
    legalStatusNotifications,
    applicationsFeed,
    applicationsTabUnreadCount,
    acknowledgeApplicationsTabSeen,
    reloadApplicationsTab,
    refreshFavoriteAnnouncementIds,
    refreshMyAnnouncements,
    handleToggleAnnouncementFavorite,
  };
}
