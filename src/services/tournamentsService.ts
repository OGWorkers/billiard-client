import { api } from "@/lib/api";
import axios from "axios";
import type {
  Bracket,
  CreateTournamentApplicationRequest,
  CreateTournamentRequest,
  FinishTournamentResponse,
  GetTournamentsParams,
  PaginatedTournamentResponse,
  Tournament,
  TournamentApplication,
  TournamentListItem,
  UpdateTournamentRequest,
} from "@/types/tournament";

const API_URL = "/api/tournaments";
const LEGACY_API_URL = "/api/tournaments";

class TournamentService {
  private async getTournamentListResponse(
    params: GetTournamentsParams,
  ): Promise<PaginatedTournamentResponse<TournamentListItem> | TournamentListItem[]> {
    const queryParams = new URLSearchParams();
    queryParams.append("page", String(params.page));
    queryParams.append("limit", String(params.limit));
    if (params.status && params.status !== "all") {
      queryParams.append("status", params.status);
    }
    if (params.search?.trim()) {
      queryParams.append("search", params.search.trim());
    }
    if (params.dateFrom?.trim()) {
      queryParams.append("dateFrom", params.dateFrom.trim());
    }
    if (params.dateTo?.trim()) {
      queryParams.append("dateTo", params.dateTo.trim());
    }
    if (typeof params.clubId === "number") {
      queryParams.append("clubId", String(params.clubId));
    }
    if (typeof params.participantId === "number") {
      queryParams.append("participantId", String(params.participantId));
    }
    if (typeof params.managerId === "number") {
      queryParams.append("managerId", String(params.managerId));
    }
    if (params.sort) {
      queryParams.append("sort", params.sort);
    }
    if (params.order) {
      queryParams.append("order", params.order);
    }

    const suffix = queryParams.toString() ? `?${queryParams.toString()}` : "";
    const url = `/tournaments${suffix}`;

    const { data } = await api.get<
      PaginatedTournamentResponse<TournamentListItem> | TournamentListItem[]
    >(url);
    return data;
  }

  private normalizeTournamentListResponse(
    data: PaginatedTournamentResponse<TournamentListItem> | TournamentListItem[],
    params: GetTournamentsParams,
  ): PaginatedTournamentResponse<TournamentListItem> {
    if (!Array.isArray(data)) {
      return data;
    }

    const page = Math.max(1, params.page);
    const limit = Math.max(1, params.limit);
    const start = (page - 1) * limit;
    const paged = data.slice(start, start + limit);
    const totalPages = Math.max(1, Math.ceil(data.length / limit));

    return {
      data: paged,
      meta: {
        total: data.length,
        page,
        limit,
        totalPages,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1,
      },
    };
  }

  private async collectAllTournaments(params: {
    status?: string;
    search?: string;
    clubId?: number;
    participantId?: number;
    sort?: "createdAt" | "startDate";
    order?: "asc" | "desc";
  }): Promise<Tournament[]> {
    const limit = 100;
    let page = 1;
    let hasNext = true;
    const result: Tournament[] = [];

    while (hasNext) {
      const response = await this.getAllPaginated({
        page,
        limit,
        ...params,
      });
      result.push(...(response.data as Tournament[]));
      hasNext = response.meta.hasNextPage;
      page += 1;
    }

    return result;
  }

  private async postTournamentWithFallback<T>(
    requestData: unknown,
  ): Promise<T> {
    try {
      const { data } = await api.post<T>("/tournaments", requestData);
      return data;
    } catch (error) {
      if (axios.isAxiosError(error) && error.response?.status === 404) {
        const { data } = await api.post<T>("/tournament", requestData);
        return data;
      }
      throw error;
    }
  }

  private async patchTournamentWithFallback<T>(
    id: number,
    requestData: unknown,
  ): Promise<T> {
    try {
      const { data } = await api.patch<T>(`/tournaments/${id}`, requestData);
      return data;
    } catch (error) {
      if (axios.isAxiosError(error) && error.response?.status === 404) {
        const { data } = await api.patch<T>(`/tournament/${id}`, requestData);
        return data;
      }
      throw error;
    }
  }

  async create(requestData: CreateTournamentRequest): Promise<Tournament> {
    return this.postTournamentWithFallback<Tournament>(requestData);
  }

  async update(id: number, requestData: UpdateTournamentRequest): Promise<Tournament> {
    return this.patchTournamentWithFallback<Tournament>(id, requestData);
  }

  async delete(id: number): Promise<void> {
    await api.delete(`/tournaments/${id}`);
  }

  async start(id: number): Promise<void> {
    await api.post(`/tournaments/${id}/start`);
  }

  async finish(id: number): Promise<FinishTournamentResponse> {
    const { data } = await api.post(`/tournaments/${id}/finish`);
    return data;
  }

  async registerUser(tournamentId: number): Promise<void> {
    await api.post(`/tournaments/${tournamentId}/players`);
  }

  async unRegisterUser(tournamentId: number): Promise<void> {
    await api.delete(`/tournaments/${tournamentId}/players`);
  }

  /** Переупорядочивание силы участников: order — userId в порядке силы (1-й = сильнейший). */
  async updateSeeds(tournamentId: number, order: number[]): Promise<void> {
    await api.patch(`/tournaments/${tournamentId}/seeds`, { order });
  }

  /** Превью сетки (не сохраняется): по варианту посева или по явной раскладке слотов (0 = bye). */
  async previewBracket(
    tournamentId: number,
    body: { variant?: string; slots?: number[] },
  ): Promise<{ slots: number[]; bracket: Bracket }> {
    const { data } = await api.post(`/tournaments/${tournamentId}/bracket/preview`, body);
    return data;
  }

  /** Сохранение сетки на сервере по выбранной раскладке слотов (0 = bye). */
  async saveBracket(tournamentId: number, slots: number[]): Promise<void> {
    await api.post(`/tournaments/${tournamentId}/bracket`, { slots });
  }

  async getApplications(tournamentId: number): Promise<TournamentApplication[]> {
    const { data } = await api.get(`/tournaments/${tournamentId}/applications`)
    return data;
  }

  async getApplicationsByUser(): Promise<TournamentApplication[]> {
    const { data } = await api.get(`/tournaments/applications/my`)
    return data;
  }

  async toggleApplicationStatus(
    applicationId: number,
    status: "approved" | "rejected",
  ): Promise<void> {
    await api.patch(`/tournaments/applications/${applicationId}/status`, { status });
  }

  /** Отзыв своей заявки участником: только pending, турнир upcoming (DELETE). */
  async cancelApplication(applicationId: number): Promise<void> {
    await api.delete(`/tournaments/applications/${applicationId}`);
  }

  async createApplication(requestData: CreateTournamentApplicationRequest): Promise<unknown> {
    const payload: Record<string, unknown> = {
      tournamentId: requestData.tournamentId,
      firstName: requestData.firstName,
      lastName: requestData.lastName,
      birthDate: requestData.birthDate,
      phone: requestData.phone,
      gender: requestData.gender,
      countryCode: requestData.countryCode,
      city: requestData.city,
      bio: requestData.bio,
    };
    const middle = requestData.middleName?.trim();
    if (middle) payload.middleName = middle;
    const email = requestData.email?.trim();
    if (email) payload.email = email;

    const { data } = await api.post(`/tournaments/applications`, payload);
    return data;
  }

  async getFiltredByStatus(status: string): Promise<Tournament[]> {
    return this.collectAllTournaments({ status });
  }

  async getHomePageTournaments(limit = 3): Promise<TournamentListItem[]> {
    const response = await this.getAllPaginated({
      page: 1,
      limit,
      sort: "startDate",
      order: "desc",
      status: "upcoming",
    });

    return response.data;
  }

  async getByParticipantId(userId: number): Promise<Tournament[]> {
    return this.collectAllTournaments({ participantId: userId });
  };

  async getAllPaginated(
    params: GetTournamentsParams,
  ): Promise<PaginatedTournamentResponse<TournamentListItem>> {
    const raw = await this.getTournamentListResponse(params);
    return this.normalizeTournamentListResponse(raw, params);
  }

  async getAll(clubId?: number): Promise<Tournament[]> {
    return this.collectAllTournaments({ clubId });
  }

  async getById(idOrSlug: number | string): Promise<Tournament | null> {
    const key = String(idOrSlug).trim();
    const res = await fetch(`${API_URL}/${key}`, {
      method: "GET",
    });

    if (res.status === 404) {
      const legacyRes = await fetch(`${LEGACY_API_URL}/${key}`, {
        method: "GET",
      });

      if (legacyRes.status === 404) {
        return null;
      }

      if (!legacyRes.ok) {
        const err = await legacyRes.json().catch(() => ({}));
        throw new Error(typeof err.error === "string" ? err.error : "Не удалось загрузить турнир");
      }

      return legacyRes.json();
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
      const legacyRes = await fetch(`${LEGACY_API_URL}/${id}/bracket`, {
        method: "GET",
      });

      if (legacyRes.status === 404) {
        return null;
      }

      if (!legacyRes.ok) {
        const err = await legacyRes.json().catch(() => ({}));
        throw new Error(typeof err.error === "string" ? err.error : "Не удалось загрузить сетку");
      }

      return legacyRes.json();
    }

    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(typeof err.error === "string" ? err.error : "Не удалось загрузить сетку");
    }

    return res.json();
  };
}

export const tournamentService = new TournamentService();
