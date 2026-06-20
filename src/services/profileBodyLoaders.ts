import { api } from "@/lib/api";
import { clubApplicationService } from "@/services/clubApplicationService";
import { juridicalApplicationService } from "@/services/juridicalApplicationService";
import type { JuridicalApplication } from "@/types/subscription";
import { managerInvitationService } from "@/services/managerInvitationService";
import type { ManagerInvitation } from "@/types/managerInvitation";
import { announcementService } from "@/services/announcementService";
import { tournamentService } from "@/services/tournamentsService";
import type { PaginatedTournamentResponse, TournamentApplication, TournamentListItem } from "@/types/tournament";
import type { ClubApplication } from "@/types/club";
import {
  normalizeFavoriteFromListItem,
  normalizeFromDetail,
  normalizeFromDto,
  normalizeNotification,
  sortByCreatedAtDesc,
  type ProfileAnnouncementItem,
  type ProfileNotificationItem,
} from "./profileBodyMapper";

export const PROFILE_TOURNAMENTS_PAGE_SIZE = 15;
export const CLUB_TOURNAMENTS_PAGE_SIZE = 6;

const TOURNAMENT_LIST_SORT = { sort: "startDate" as const, order: "desc" as const };

function parseNotificationRows(payload: unknown): Record<string, unknown>[] {
  if (Array.isArray(payload)) {
    return payload as Record<string, unknown>[];
  }
  if (
    payload &&
    typeof payload === "object" &&
    Array.isArray((payload as { items?: Record<string, unknown>[] }).items)
  ) {
    return (payload as { items: Record<string, unknown>[] }).items;
  }
  return [];
}

function loadScopedNotifications(scope: string): Promise<ProfileNotificationItem[]> {
  return api
    .get<Record<string, unknown> | Record<string, unknown>[]>("/notifications", {
      params: { scope },
    })
    .then((response) =>
      sortByCreatedAtDesc(
        parseNotificationRows(response.data)
          .map(normalizeNotification)
          .filter((item) => item.id > 0),
      ),
    );
}

export async function loadParticipantTournamentsPage(
  playerId: number,
  page: number,
): Promise<PaginatedTournamentResponse<TournamentListItem>> {
  return tournamentService.getAllPaginated({
    page,
    limit: PROFILE_TOURNAMENTS_PAGE_SIZE,
    participantId: playerId,
    ...TOURNAMENT_LIST_SORT,
  });
}

export async function loadManagedTournamentsPage(
  managerId: number,
  page: number,
): Promise<PaginatedTournamentResponse<TournamentListItem>> {
  return tournamentService.getAllPaginated({
    page,
    limit: PROFILE_TOURNAMENTS_PAGE_SIZE,
    managerId,
    ...TOURNAMENT_LIST_SORT,
  });
}

export async function loadClubTournamentsPage(
  clubId: number,
  page: number,
): Promise<PaginatedTournamentResponse<TournamentListItem>> {
  return tournamentService.getAllPaginated({
    page,
    limit: CLUB_TOURNAMENTS_PAGE_SIZE,
    clubId,
    ...TOURNAMENT_LIST_SORT,
  });
}

export async function loadApplicationsTabBundle(): Promise<{
  applications: TournamentApplication[];
  legalNotifications: ProfileNotificationItem[];
  clubNotifications: ProfileNotificationItem[];
  clubApplication: ClubApplication | null;
  juridicalApplication: JuridicalApplication | null;
  incomingInvitations: ManagerInvitation[];
  outgoingInvitations: ManagerInvitation[];
}> {
  const [
    data,
    legalNotifications,
    clubNotifications,
    clubApplication,
    juridicalApplication,
    incomingInvitations,
    outgoingInvitations,
  ] = await Promise.all([
    tournamentService.getApplicationsByUser(),
    loadScopedNotifications("subscription_application"),
    loadScopedNotifications("club_application"),
    clubApplicationService.getMy(),
    juridicalApplicationService.getMy(),
    managerInvitationService.getIncoming(),
    managerInvitationService.getOutgoing(),
  ]);

  return {
    applications: sortByCreatedAtDesc(data),
    legalNotifications,
    clubNotifications,
    clubApplication,
    juridicalApplication,
    incomingInvitations,
    outgoingInvitations,
  };
}

export async function loadFavoriteAnnouncementsByIds(
  refs: Array<{ id: number; key: number | string }>,
): Promise<{ items: ProfileAnnouncementItem[]; missingIds: number[]; unresolvedIds: number[] }> {
  if (refs.length === 0) {
    return { items: [], missingIds: [], unresolvedIds: [] };
  }

  const byId = new Map<number, ProfileAnnouncementItem>();
  const numericIds = [...new Set(refs.map((ref) => ref.id).filter((id) => id > 0))];

  if (numericIds.length > 0) {
    const batchItems = await announcementService.getByIds(numericIds);
    for (const dto of batchItems) {
      if (dto.id > 0) {
        byId.set(dto.id, normalizeFavoriteFromListItem(dto));
      }
    }
  }

  const missingIds: number[] = [];
  const unresolvedIds: number[] = [];
  const fallbackRefs = refs.filter((ref) => !byId.has(ref.id));

  if (fallbackRefs.length > 0) {
    const results = await Promise.allSettled(
      fallbackRefs.map((ref) => announcementService.getById(ref.key)),
    );
    results.forEach((result, index) => {
      if (result.status !== "fulfilled") {
        const status = (result.reason as { response?: { status?: number } } | undefined)?.response
          ?.status;
        if (status === 404) {
          if (typeof fallbackRefs[index].key === "string") {
            missingIds.push(fallbackRefs[index].id);
          } else {
            unresolvedIds.push(fallbackRefs[index].id);
          }
        }
        return;
      }
      const normalized = normalizeFromDetail(result.value);
      if (normalized.id > 0) {
        byId.set(normalized.id, normalized);
      }
    });
  }

  return {
    items: refs.map((ref) => byId.get(ref.id)).filter((item): item is ProfileAnnouncementItem => Boolean(item)),
    missingIds,
    unresolvedIds,
  };
}

export async function loadMyAnnouncementsLists(): Promise<{
  active: ProfileAnnouncementItem[];
  inactive: ProfileAnnouncementItem[];
}> {
  const [activeRes, inactiveRes] = await Promise.all([
    announcementService.getMy({ status: "active", page: 1, limit: 100 }),
    announcementService.getMy({ status: "inactive", page: 1, limit: 100 }),
  ]);
  return {
    active: activeRes.data.filter((d) => d.id > 0).map((d) => normalizeFromDto(d, "active")),
    inactive: inactiveRes.data.filter((d) => d.id > 0).map((d) => normalizeFromDto(d, "inactive")),
  };
}
