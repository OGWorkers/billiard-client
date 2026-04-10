import type { CreateTournamentRequest, Tournament } from "@/types/tournament";

const API_URL = "/api/tournaments";

class TournamentService {
  async create(data: CreateTournamentRequest): Promise<Tournament> {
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

  async getAll(): Promise<Tournament[]> {
    const res = await fetch(`${API_URL}`, {
      method: "GET",
    });
    const data = await res.json();
    return data;
  }

  async getById(id: number): Promise<Tournament | null> {
    const res = await fetch(`${API_URL}/${id}`, {
      method: "GET",
    });

    if (res.status === 404) {
      return null;
    }

    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(typeof err.error === "string" ? err.error : "Не удалось загрузить турнир");
    }

    return res.json();
  }
}

export const tournamentService = new TournamentService();
