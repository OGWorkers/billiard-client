import { api } from "@/lib/api";
import type {
  ApplicationUnreadMarkSeenPayload,
  ApplicationUnreadSummary,
  OrganizerTournamentUnread,
} from "@/types/applicationUnread";

function num(v: unknown): number {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
}

function normalizeOrganizerRow(raw: Record<string, unknown>): OrganizerTournamentUnread | null {
  const tournamentId = num(
    raw.tournamentId ?? raw.TournamentId ?? raw.tournament_id,
  );
  const unreadCount = num(raw.unreadCount ?? raw.UnreadCount ?? raw.unread_count);
  if (tournamentId <= 0) return null;
  return { tournamentId, unreadCount: Math.max(0, unreadCount) };
}

function normalizeSummaryPayload(body: unknown): ApplicationUnreadSummary {
  if (!body || typeof body !== "object") {
    return { myApplicationsUnread: 0, managerInvitationsUnread: 0, organizer: [] };
  }
  const o = body as Record<string, unknown>;
  const my =
    num(o.myApplicationsUnread ?? o.MyApplicationsUnread ?? o.my_applications_unread);
  const orgRaw = o.organizer ?? o.Organizer ?? o.organizers;
  const rows = Array.isArray(orgRaw) ? orgRaw : [];
  const organizer = rows
    .map((r) => (r && typeof r === "object" ? normalizeOrganizerRow(r as Record<string, unknown>) : null))
    .filter((x): x is OrganizerTournamentUnread => x != null);
  const mgrRaw =
    o.managerInvitationsUnread ??
    o.ManagerInvitationsUnread ??
    o.manager_invitations_unread;
  return {
    myApplicationsUnread: Math.max(0, my),
    organizer,
    managerInvitationsUnread: Math.max(0, num(mgrRaw)),
  };
}

class ApplicationUnreadService {
  async getSummary(): Promise<ApplicationUnreadSummary> {
    try {
      const { data } = await api.get<unknown>("/users/me/application-unread");
      return normalizeSummaryPayload(data);
    } catch {
      return { myApplicationsUnread: 0, managerInvitationsUnread: 0, organizer: [] };
    }
  }

  async markSeen(payload: ApplicationUnreadMarkSeenPayload): Promise<void> {
    await api.post("/users/me/application-unread/mark-seen", payload);
  }
}

export const applicationUnreadService = new ApplicationUnreadService();
