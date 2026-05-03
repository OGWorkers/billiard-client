import { api } from "@/lib/api";
import type {
  Club,
  ClubBranch,
  ClubInvitation,
  ClubListItem,
  ClubMapMarker,
  ClubsListResponse,
  CreateClubBranchRequest,
  CreateClubRequest,
  GetClubsListParams,
  InvitationStatus,
  UpdateClubBranchRequest,
  UpdateClubRequest,
} from "@/types/club";

const API_URL = "/api/clubs";

const MANAGER_CLUBS_PAGE_LIMIT = 500;

function buildClubsQuery(params: GetClubsListParams): string {
  const searchParams = new URLSearchParams();
  if (params.page != null) searchParams.set("page", String(params.page));
  if (params.limit != null) searchParams.set("limit", String(params.limit));
  if (params.q?.trim()) searchParams.set("q", params.q.trim());
  if (params.city?.trim()) searchParams.set("city", params.city.trim());
  if (params.country?.trim()) searchParams.set("country", params.country.trim());
  if (params.managerId != null) searchParams.set("managerId", String(params.managerId));
  if (params.active === true) searchParams.set("active", "true");
  const qs = searchParams.toString();
  return qs ? `?${qs}` : "";
}

function parseClubsListResponse(json: unknown, fallbackLimit: number): ClubsListResponse {
  if (!json || typeof json !== "object" || !("items" in json)) {
    return { items: [], total: 0, page: 1, limit: fallbackLimit };
  }
  const o = json as Record<string, unknown>;
  const items = (Array.isArray(o.items) ? o.items : []) as ClubListItem[];
  const total = typeof o.total === "number" ? o.total : items.length;
  const page = typeof o.page === "number" ? o.page : 1;
  const limit = typeof o.limit === "number" ? o.limit : fallbackLimit;
  return { items, total, page, limit };
}

function normalizeClubPayload(payload: unknown): Club {
  const source = payload as Record<string, unknown> | null | undefined;
  const nested =
    (source?.club as Record<string, unknown> | undefined) ??
    (source?.data as Record<string, unknown> | undefined) ??
    ((source?.data as Record<string, unknown> | undefined)?.club as Record<string, unknown> | undefined);
  return (nested ?? source) as Club;
}

class ClubService {
  async create(requestData: CreateClubRequest): Promise<Club> {
    const { data } = await api.post("/clubs", requestData);
    return normalizeClubPayload(data);
  }

  async update(id: number, requestData: UpdateClubRequest): Promise<Club> {
    const { data } = await api.patch(`/clubs/${id}`, requestData);
    return normalizeClubPayload(data);
  }

  async delete(id: number): Promise<void> {
    const { data } = await api.delete(`/clubs/${id}`);
    return data;
  }

  /**
   * Каталог с пагинацией и фильтрами на бэке.
   */
  async getList(params: GetClubsListParams = {}): Promise<ClubsListResponse> {
    const limit = params.limit ?? 40;
    const res = await fetch(`${API_URL}${buildClubsQuery(params)}`, {
      method: "GET",
    });
    if (!res.ok) {
      throw new Error("Не удалось загрузить список клубов");
    }
    const data = await res.json();
    return parseClubsListResponse(data, limit);
  }

  /**
   * Клубы менеджера (селекты, профиль). Одна страница с увеличенным limit.
   */
  async getAll(userId?: number): Promise<ClubListItem[]> {
    const res = await this.getList({
      page: 1,
      limit: MANAGER_CLUBS_PAGE_LIMIT,
      ...(userId !== undefined ? { managerId: userId } : {}),
    });
    return res.items;
  }

  async getHomePageClubs(limit = 4): Promise<ClubListItem[]> {
    const res = await this.getList({
      page: 1,
      limit,
      active: true,
    });
    return res.items;
  }

  async getById(idOrSlug: number | string): Promise<Club | null> {
    const key = String(idOrSlug).trim();
    const res = await fetch(`${API_URL}/${key}`, { method: "GET" });
    if (res.status === 404) return null;
    if (!res.ok) throw new Error("Не удалось загрузить клуб");
    return res.json();
  }

  /** Публичная карта маркеров — точки филиалов (без JWT). */
  async getMap(): Promise<ClubMapMarker[]> {
    const res = await fetch(`${API_URL}/map`, { method: "GET" });
    if (!res.ok) throw new Error("Не удалось загрузить данные карты клубов");
    return res.json();
  }

  async getBranches(clubId: number): Promise<ClubBranch[]> {
    const { data } = await api.get<ClubBranch[]>(`/clubs/${clubId}/branches`);
    return data;
  }

  async createBranch(clubId: number, body: CreateClubBranchRequest): Promise<ClubBranch> {
    const { data } = await api.post<ClubBranch>(`/clubs/${clubId}/branches`, body);
    return data;
  }

  async updateBranch(branchId: number, body: UpdateClubBranchRequest): Promise<ClubBranch> {
    const { data } = await api.put<ClubBranch>(`/branches/${branchId}`, body);
    return data;
  }

  async deleteBranch(branchId: number): Promise<void> {
    await api.delete(`/branches/${branchId}`);
  }

  /** Превью координат по строке адреса (требуется JWT). */
  async geocode(address: string): Promise<{ lat: number; lng: number }> {
    const { data } = await api.post<{ lat: number; lng: number }>("/geocode", { address });
    return data;
  }

  // Приглашения
  async getMyInvitations(): Promise<ClubInvitation[]> {
    const { data } = await api.get(`/clubs/invitations/my`)
    return data
  }
  
  /** Снятие руководителя с клуба (не приглашение). */
  async removeManager(clubId: number, userId: number): Promise<void> {
    await api.delete(`/clubs/${clubId}/managers/${userId}`);
  }

  async respondToInvitation(invitationId: number, status: Extract<InvitationStatus, 'accepted' | 'rejected'>): Promise<void> {
    await api.patch(`/clubs/invitations/${invitationId}/status`, { status })
  }
}

export const clubService = new ClubService();
