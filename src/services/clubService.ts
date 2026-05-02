import { api } from "@/lib/api";
import type {
  Club,
  ClubInvitation,
  ClubMapMarker,
  CreateClubRequest,
  InvitationStatus,
  UpdateClubRequest,
} from "@/types/club";

const API_URL = "/api/clubs";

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

  async getAll(userId?: number): Promise<Club[]> {
    let url = API_URL;

    if (userId !== undefined) {
      url += `?managerId=${userId}`;
    }
    const res = await fetch(url, {
      method: "GET",
    });
    const data = await res.json();
    return data;
  }

  async getHomePageClubs(limit = 4): Promise<Club[]> {
    const params = new URLSearchParams({
      active: "true", // Показывать только активные клубы
      limit: String(limit),
    });

    const res = await fetch(`${API_URL}?${params.toString()}`, {
      method: "GET",
    });

    if (!res.ok) {
      throw new Error("Не удалось загрузить клубы для главной страницы");
    }

    const data = await res.json();
    return data;
  }

  async getById(idOrSlug: number | string): Promise<Club | null> {
    const key = String(idOrSlug).trim();
    const res = await fetch(`${API_URL}/${key}`, { method: "GET" });
    if (res.status === 404) return null;
    if (!res.ok) throw new Error("Не удалось загрузить клуб");
    return res.json();
  }

  /** Публичная карта маркеров (без JWT). */
  async getMap(): Promise<ClubMapMarker[]> {
    const res = await fetch(`${API_URL}/map`, { method: "GET" });
    if (!res.ok) throw new Error("Не удалось загрузить данные карты клубов");
    return res.json();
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
