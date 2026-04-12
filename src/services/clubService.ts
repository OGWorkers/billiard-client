import { api } from "@/lib/api";
import type { Club, CreateClubRequest } from "@/types/club";

const API_URL = "/api/clubs";

class ClubService {
  async create(requestData: CreateClubRequest): Promise<Club> {
    const { data } = await api.post("/clubs", requestData);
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

  async getById(id: number): Promise<Club | null> {
    const res = await fetch(`${API_URL}/${id}`, { method: "GET" });
    if (res.status === 404) return null;
    if (!res.ok) throw new Error("Не удалось загрузить клуб");
    return res.json();
  }

  async update(id: number, requestData: CreateClubRequest): Promise<Club> {
    const { data } = await api.put(`/clubs/${id}`, requestData);
    return data;
  }
}

export const clubService = new ClubService();
