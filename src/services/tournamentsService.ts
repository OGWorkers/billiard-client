import { api } from "@/lib/api";
import type { Bracket, CreateTournamentRequest, Tournament, UpdateTournamentRequest } from "@/types/tournament";

const API_URL = "/api/tournaments";

class TournamentService {
  private readonly pendingGetRequests = new Map<string, Promise<unknown>>();

  private dedupeGet<T>(key: string, request: () => Promise<T>): Promise<T> {
    const pending = this.pendingGetRequests.get(key);
    if (pending) {
      return pending as Promise<T>;
    }

    const next = request().finally(() => {
      this.pendingGetRequests.delete(key);
    });

    this.pendingGetRequests.set(key, next as Promise<unknown>);
    return next;
  }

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

  async getFiltredByStatus(status: string): Promise<Tournament[]> {
    return this.dedupeGet(`getFiltredByStatus:${status}`, async () => {
      const res = await fetch(`${API_URL}?status=${status}`, {
        method: "GET",
      });
      return res.json();
    });
  }

  async getByParticipantId(userId: number): Promise<Tournament[]> {
    return this.dedupeGet(`getByParticipantId:${userId}`, async () => {
      const res = await api.get("/tournaments", {
        params: { participantId: userId },
      });

      return res.data;
    });
  }

  async getAll(clubId?: number): Promise<Tournament[]> {
    const requestKey = `getAll:${clubId ?? "all"}`;
    return this.dedupeGet(requestKey, async () => {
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
    });
  }

  async getById(id: number): Promise<Tournament | null> {
    return this.dedupeGet(`getById:${id}`, async () => {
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
    });
  }

  async getBracket(id: number): Promise<Bracket | null> {
    return this.dedupeGet(`getBracket:${id}`, async () => {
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
    });
  }
}

export const tournamentService = new TournamentService();
