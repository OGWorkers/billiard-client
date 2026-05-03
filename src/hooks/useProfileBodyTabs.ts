"use client";

import { startTransition, useCallback, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import type { AnnouncementTab } from "@/services/profileBodyMapper";

export type ProfilePageTab = "profile" | "applications" | "announcements" | "favorites";
export type TournamentSubTab = "participating" | "mine";

type Options = {
  showFavoritesTab: boolean;
  showApplicationsTab: boolean;
  showAnnouncementsTab: boolean;
};

export function useProfileBodyTabs({
  showFavoritesTab,
  showApplicationsTab,
  showAnnouncementsTab,
}: Options) {
  const searchParams = useSearchParams();
  const [activePageTab, setActivePageTab] = useState<ProfilePageTab>("profile");
  const [activeTournamentTab, setActiveTournamentTab] = useState<TournamentSubTab>("participating");
  const [activeAnnouncementTab, setActiveAnnouncementTab] = useState<AnnouncementTab>("active");

  const tabParam = searchParams.get("tab");
  const announcementTabParam = searchParams.get("announcementTab");

  useEffect(() => {
    startTransition(() => {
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
    });
  }, [tabParam, announcementTabParam, showAnnouncementsTab, showFavoritesTab, showApplicationsTab]);

  const activePageTabResolved = useMemo<ProfilePageTab>(() => {
    if (activePageTab === "favorites" && !showFavoritesTab) return "profile";
    if (activePageTab === "applications" && !showApplicationsTab) return "profile";
    return activePageTab;
  }, [activePageTab, showApplicationsTab, showFavoritesTab]);

  const goToProfileTab = useCallback(() => setActivePageTab("profile"), []);
  const goToApplicationsTab = useCallback(() => setActivePageTab("applications"), []);
  const goToAnnouncementsTab = useCallback(() => setActivePageTab("announcements"), []);
  const goToFavoritesTab = useCallback(() => setActivePageTab("favorites"), []);
  const selectParticipatingTournaments = useCallback(() => setActiveTournamentTab("participating"), []);
  const selectManagedTournaments = useCallback(() => setActiveTournamentTab("mine"), []);
  const selectActiveAnnouncements = useCallback(() => setActiveAnnouncementTab("active"), []);
  const selectInactiveAnnouncements = useCallback(() => setActiveAnnouncementTab("inactive"), []);

  return {
    activePageTab: activePageTabResolved,
    activeTournamentTab,
    activeAnnouncementTab,
    setActiveTournamentTab,
    goToProfileTab,
    goToApplicationsTab,
    goToAnnouncementsTab,
    goToFavoritesTab,
    selectParticipatingTournaments,
    selectManagedTournaments,
    selectActiveAnnouncements,
    selectInactiveAnnouncements,
  };
}
