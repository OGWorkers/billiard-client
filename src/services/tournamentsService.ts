import type { CreateTournamentRequest, Tournament, TournamentRegisterRequest } from "@/types/tournament";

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
      throw new Error(err.error || "Не удалось создать турнир");
    }
    return res.json();
  }

  async getAll(clubId?: number): Promise<Tournament[]> {
    let url = API_URL;

    if (clubId !== undefined) {
      url += `?clubId=${clubId}`;
    }

    const res = await fetch(url, {
      method: "GET",
    });

    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || "Не удалось загрузить турниры");
    }

    return res.json();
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
  
  async registerUser(data: TournamentRegisterRequest): Promise<void> {
    const res = await fetch(`${API_URL}/${data.tournamentId}/register`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    });

    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || "Не удалось зарегистрироваться на турнир");
    }
    return res.json();
  }
}

export const tournamentService = new TournamentService();
