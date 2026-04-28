import { api } from "@/lib/api";
import type { Bracket, CreateTournamentApplicationRequest, CreateTournamentRequest, Tournament, TournamentApplication, UpdateTournamentRequest } from "@/types/tournament";

const API_URL = "/api/tournaments";

class TournamentService {
  async create(requestData: CreateTournamentRequest): Promise<Tournament> {
    const { data } = await api.post(`/tournaments`, requestData);
    return data;
  }

  async update(id: number, requestData: UpdateTournamentRequest): Promise<Tournament> {
    const { data } = await api.patch(`/tournaments/${id}`, requestData);
    return data;
  }

  async delete(id: number): Promise<any> {
    const { data } = await api.delete(`/tournaments/${id}`);
    return data;
  }

  async start(id: number): Promise<any> {
    const { data } = await api.post(`/tournaments/${id}/start`);
    return data;
  }

  async finish(id: number): Promise<any> {
    const { data } = await api.post(`/tournaments/${id}/finish`);
    return data;
  }

  async registerUser(tournamentId: number): Promise<any> {
    const { data } = await api.post(`/tournaments/${tournamentId}/players`);
    return data;
  }

  async unRegisterUser(tournamentId: number): Promise<any> {
    const { data } = await api.delete(`/tournaments/${tournamentId}/players`);
    return data;
  }

  async getApplications(tournamentId: number): Promise<TournamentApplication[]> {
    const { data } = await api.get(`/tournaments/${tournamentId}/applications`)
    return data;
  }

  async getApplicationsByUser(): Promise<TournamentApplication[]> {
    const { data } = await api.get(`/tournaments/applications/my`)
    return data;
  }

  async toggleApplicationStatus(applicationId: number, status: string): Promise<void> {
    await api.patch(`/tournaments/applications/${applicationId}/status`, { status })
  }

  async createApplication(requestData: CreateTournamentApplicationRequest): Promise<any> {
    const { data } = await api.post(`/tournaments/applications`, requestData);
    return data;
  }

  async getFiltredByStatus(status: string): Promise<Tournament[]> {
    const res = await api.get<Tournament[]>(`/tournaments/`, {
      params: { status },
    });

    return res.data;
  }

  async getHomePageTournaments(limit = 3): Promise<Tournament[]> {
    const res = await api.get<Tournament[]>(`/tournaments/`, {
      params: {
        homePage: true,
        limit,
        sort: "startDate",
      },
    });

    return res.data;
  }

  async getByParticipantId(userId: number): Promise<Tournament[]> {
    const res = await api.get("/tournaments", {
      params: { participantId: userId },
    });

    return res.data;
  };

  async getAll(clubId?: number): Promise<Tournament[]> {
    const params = new URLSearchParams();

    if (clubId !== undefined) {
      params.append("clubId", String(clubId));
    }

    const url = `${API_URL}${params.toString() ? `?${params.toString()}` : ""}`;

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
  };

  async getBracket(id: number): Promise<Bracket | null> {
    const res = await fetch(`${API_URL}/${id}/bracket`, {
      method: "GET",
    });

    if (res.status === 404) {
      return null;
    }

    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(typeof err.error === "string" ? err.error : "Не удалось загрузить сетку");
    }

    return res.json();
  };
}

export const tournamentService = new TournamentService();
