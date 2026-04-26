import { api } from "@/lib/api";
import { GetRequestsResponse, RequestStatus, RequestType } from "@/types/request";

class AdminUserService {
    async getJuridicalRequests(
        type?: RequestType,
        status?: RequestStatus,
        page = 1,
        limit = 5
    ): Promise<GetRequestsResponse> {
        const res = await api.get<GetRequestsResponse>("/api/admin/users", {
            params: {
                type,
                status,
                page,
                limit,
            },
        });
        return res.data;
    }

    async updateRequestStatus(
        id: number,
        status: RequestStatus,
        comment?: string
    ): Promise<Request> {
        const res = await api.patch<Request>(`/api/admin/users/${id}`, { status, comment });
        return res.data;
    }
}

export const adminUserService = new AdminUserService();