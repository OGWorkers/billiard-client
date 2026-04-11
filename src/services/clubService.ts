import type { Club, CreateClubRequest } from "@/types/club";

const API_URL = "/api/clubs";

class ClubService {
  async create(data: CreateClubRequest): Promise<Club> {
    const res = await fetch(`${API_URL}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    });

    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || "Register failed");
    }

    return res.json();
  }

  async getAll(): Promise<Club[]> {
    const res = await fetch(`${API_URL}`, {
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
}

export const clubService = new ClubService();
