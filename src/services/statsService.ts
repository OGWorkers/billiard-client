import { api } from "@/lib/api";
import { AdminStatsResponse, StatsResponse } from "@/types/stats";

const API = "/api/stats"

class StatsService {
    async getStats(): Promise<StatsResponse> {
        const { data } = await api.get("/stats")
        return data;
    }

    async getAdminStats(): Promise<AdminStatsResponse> {
        const { data } = await api.get("/admin/stats")
        return data;
    }
}

export const statsService = new StatsService();