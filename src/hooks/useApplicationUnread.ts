"use client";

import { useCallback, useEffect, useState } from "react";
import { applicationUnreadService } from "@/services/applicationUnreadService";
import type { ApplicationUnreadSummary } from "@/types/applicationUnread";

const empty: ApplicationUnreadSummary = {
  myApplicationsUnread: 0,
  managerInvitationsUnread: 0,
  organizer: [],
};

export function useApplicationUnread(enabled: boolean) {
  const [summary, setSummary] = useState<ApplicationUnreadSummary>(empty);

  const refresh = useCallback(async () => {
    if (!enabled) return;
    setSummary(await applicationUnreadService.getSummary());
  }, [enabled]);

  useEffect(() => {
    if (!enabled) {
      setSummary(empty);
      return;
    }
    void refresh();
  }, [enabled, refresh]);

  useEffect(() => {
    if (!enabled) return;
    const onVis = () => {
      if (document.visibilityState === "visible") void refresh();
    };
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, [enabled, refresh]);

  const markMyApplicationsSeen = useCallback(async () => {
    await applicationUnreadService.markSeen({ scope: "my_applications" });
  }, []);

  const markTournamentApplicationsSeen = useCallback(async (tournamentId: number) => {
    await applicationUnreadService.markSeen({
      scope: "tournament_applications",
      tournamentId,
    });
  }, []);

  const markManagerInvitationsSeen = useCallback(async () => {
    await applicationUnreadService.markSeen({ scope: "manager_invitations" });
  }, []);

  const organizerUnreadFor = useCallback(
    (tournamentId: number) => {
      const row = summary.organizer.find((x) => x.tournamentId === tournamentId);
      const n = row?.unreadCount ?? 0;
      return n > 0 ? n : 0;
    },
    [summary.organizer],
  );

  const applicationsTabUnreadCount =
    summary.myApplicationsUnread + summary.managerInvitationsUnread;

  return {
    myApplicationsUnread: summary.myApplicationsUnread,
    managerInvitationsUnread: summary.managerInvitationsUnread,
    applicationsTabUnreadCount,
    organizerUnreadFor,
    refresh,
    markMyApplicationsSeen,
    markTournamentApplicationsSeen,
    markManagerInvitationsSeen,
  };
}
