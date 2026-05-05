import { api } from "@/lib/api";
import { announcementService } from "@/services/announcementService";
import { clubService } from "@/services/clubService";
import { tournamentService } from "@/services/tournamentsService";
import type { Tournament, TournamentApplication } from "@/types/tournament";
import {
  isLegalStatusNotification,
  normalizeFromDetail,
  normalizeFromDto,
  normalizeNotification,
  type ProfileAnnouncementItem,
  type ProfileNotificationItem,
} from "./profileBodyMapper";

export async function loadParticipantTournaments(playerId: number): Promise<Tournament[]> {
  return tournamentService.getByParticipantId(playerId);
}

export async function loadManagedTournamentsMerged(playerId: number): Promise<Tournament[]> {
  const managerClubs = await clubService.getAll(playerId);
  const managerClubIds = managerClubs.map((club) => club.id).filter((id) => Number.isFinite(id));
  if (managerClubIds.length === 0) return [];
  const groupedTournaments = await Promise.all(
    managerClubIds.map((clubId) => tournamentService.getAll(clubId)),
  );
  const merged = groupedTournaments.flat();
  return Array.from(new Map(merged.map((tournament) => [tournament.id, tournament])).values());
}

export async function loadApplicationsTabBundle(): Promise<{
  applications: TournamentApplication[];
  tournamentNames: Record<number, string>;
  tournamentSlugs: Record<number, string>;
  legalNotifications: ProfileNotificationItem[];
}> {
  const [data, notificationsRes] = await Promise.all([
    tournamentService.getApplicationsByUser(),
    api.get<Record<string, unknown> | Record<string, unknown>[]>("/notifications"),
  ]);

  const uniqueIds = [...new Set(data.map((a) => a.tournamentId))];
  const results = await Promise.all(uniqueIds.map((id) => tournamentService.getById(id)));
  const tournamentNames: Record<number, string> = {};
  const tournamentSlugs: Record<number, string> = {};
  uniqueIds.forEach((id, i) => {
    if (results[i]?.title) tournamentNames[id] = results[i]!.title;
    if (results[i]?.slug) tournamentSlugs[id] = results[i]!.slug;
  });

  const notificationsPayload = notificationsRes.data;
  const rows = (Array.isArray(notificationsPayload)
    ? notificationsPayload
    : Array.isArray(
          (notificationsPayload as { items?: Record<string, unknown>[] } | null)?.items,
        )
      ? (notificationsPayload as { items: Record<string, unknown>[] }).items
      : []) as Record<string, unknown>[];

  const legalNotifications = rows
    .map(normalizeNotification)
    .filter((item) => item.id > 0)
    .filter(isLegalStatusNotification)
    .sort(
      (a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime(),
    );

  return {
    applications: data,
    tournamentNames,
    tournamentSlugs,
    legalNotifications,
  };
}

export async function loadFavoriteAnnouncementsByIds(
  refs: Array<{ id: number; key: number | string }>,
): Promise<{ items: ProfileAnnouncementItem[]; missingIds: number[]; unresolvedIds: number[] }> {
  if (refs.length === 0) {
    return { items: [], missingIds: [], unresolvedIds: [] };
  }
  const results = await Promise.allSettled(refs.map((ref) => announcementService.getById(ref.key)));
  const byId = new Map<number, ProfileAnnouncementItem>();
  const missingIds: number[] = [];
  const unresolvedIds: number[] = [];
  results.forEach((result, index) => {
    if (result.status !== "fulfilled") {
      const status = (result.reason as { response?: { status?: number } } | undefined)?.response?.status;
      if (status === 404) {
        if (typeof refs[index].key === "string") {
          missingIds.push(refs[index].id);
        } else {
          unresolvedIds.push(refs[index].id);
        }
      }
      return;
    }
    const normalized = normalizeFromDetail(result.value);
    if (normalized.id > 0) {
      byId.set(normalized.id, normalized);
    }
  });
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
