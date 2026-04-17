import { api } from "@/lib/api";
import { Match, UpdateMatchScoreRequest } from "@/types/match";

const API_URL = "/api/matchs";

class MatchService {
    async start(id: number): Promise<any> {
        const { data } = await api.post(`/matches/${id}/start`);
        return data;
    }

    async pause(id: number): Promise<any> {
        const { data } = await api.post(`/matches/${id}/pause`);
        return data;
    }

    async resume(id: number): Promise<any> {
        const { data } = await api.post(`/matches/${id}/resume`);
        return data;
    }

    async update(id: number, request: UpdateMatchScoreRequest): Promise<Match> {
        const { data } = await api.patch(`/matches/${id}/score`, request);
        return data;
    }
}

export const matchService = new MatchService();
