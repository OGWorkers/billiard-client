import { api } from "@/lib/api";
import { Match, UpdateMatchScoreRequest } from "@/types/match";

class MatchService {
    async start(id: number): Promise<void> {
        await api.post(`/matches/${id}/start`);
    }

    async pause(id: number): Promise<void> {
        await api.post(`/matches/${id}/pause`);
    }

    async resume(id: number): Promise<void> {
        await api.post(`/matches/${id}/resume`);
    }

    async update(id: number, request: UpdateMatchScoreRequest): Promise<Match> {
        const { data } = await api.patch(`/matches/${id}/score`, request);
        return data;
    }
}

export const matchService = new MatchService();
