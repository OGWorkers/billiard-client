import { api } from "@/lib/api";
import { GetRequestsResponse, Request, RequestStatus, RequestType } from "@/types/request";
import { AdminStatsResponse } from "@/types/stats";

const API = "/api/admin"

class AdminService {
    async getJuridicalRequests(
        type?: RequestType,
        status?: RequestStatus,
        page = 1,
        limit = 5
    ): Promise<GetRequestsResponse> {
        const res = await api.get<GetRequestsResponse>(`${API}/users`, {
            params: {
                type,
                status,
                page,
                limit,
            },
        });
        return res.data;
    }

    async getAdminStats(): Promise<AdminStatsResponse> {
        const { data } = await api.get(`${API}/stats`);
        return data;
    }

    async updateRequestStatus(
        id: number,
        status: RequestStatus,
        comment?: string
    ): Promise<Request> {
        const res = await api.patch<Request>(`${API}/users/${id}`, { status, comment });
        return res.data;
    }
}

export const adminService = new AdminService();