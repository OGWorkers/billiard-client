"use client";

import { useCallback, useEffect, useState } from "react";
import { applicationUnreadService } from "@/services/applicationUnreadService";
import { tokenService } from "@/lib/tokenService";
import type { ApplicationUnreadSummary } from "@/types/applicationUnread";

const empty: ApplicationUnreadSummary = {
  myApplicationsUnread: 0,
  managerInvitationsUnread: 0,
  organizer: [],
};

export function useApplicationUnread(enabled: boolean) {
  const [summary, setSummary] = useState<ApplicationUnreadSummary>(empty);
  const effectiveSummary = enabled ? summary : empty;

  const refresh = useCallback(async () => {
    if (!enabled) return;
    if (!tokenService.get()) return;
    setSummary(await applicationUnreadService.getSummary());
  }, [enabled]);

  useEffect(() => {
    if (!enabled) return;
    if (!tokenService.get()) return;
    let cancelled = false;
    void applicationUnreadService.getSummary().then((data) => {
      if (!cancelled) setSummary(data);
    });
    return () => {
      cancelled = true;
    };
  }, [enabled]);

  useEffect(() => {
    if (!enabled) return;
    const onVis = () => {
      if (document.visibilityState === "visible" && tokenService.get()) void refresh();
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
      const row = effectiveSummary.organizer.find((x) => x.tournamentId === tournamentId);
      const n = row?.unreadCount ?? 0;
      return n > 0 ? n : 0;
    },
    [effectiveSummary.organizer],
  );

  const applicationsTabUnreadCount =
    effectiveSummary.myApplicationsUnread + effectiveSummary.managerInvitationsUnread;

  return {
    myApplicationsUnread: effectiveSummary.myApplicationsUnread,
    managerInvitationsUnread: effectiveSummary.managerInvitationsUnread,
    applicationsTabUnreadCount,
    organizerUnreadFor,
    refresh,
    markMyApplicationsSeen,
    markTournamentApplicationsSeen,
    markManagerInvitationsSeen,
  };
}
