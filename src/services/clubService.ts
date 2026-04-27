import { api } from "@/lib/api";
import type { Club, CreateClubRequest, UpdateClubRequest } from "@/types/club";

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

  async delete(id: number): Promise<any> {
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

  async getById(id: number): Promise<Club | null> {
    const res = await fetch(`${API_URL}/${id}`, { method: "GET" });
    if (res.status === 404) return null;
    if (!res.ok) throw new Error("Не удалось загрузить клуб");
    return res.json();
  }

  async addManager(clubId: number, userId: number): Promise<void> {
    await api.post(`/clubs/${clubId}/managers/${userId}`);
  }
}

export const clubService = new ClubService();
