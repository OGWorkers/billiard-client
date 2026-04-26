import { api } from "@/lib/api";
import { GetRequestsResponse, Request, RequestStatus, RequestType } from "@/types/request";

class RequestService {
    admin = {
        getAllRequests: async (): Promise<Request[]> => {
            const res = await api.get<Request[]>("/api/admin/requests/all");
            return res.data;
        },

        getRequests: async (
            type?: RequestType,
            status?: RequestStatus,
            page = 1,
            limit = 5
        ): Promise<GetRequestsResponse> => {
            const res = await api.get<GetRequestsResponse>("/api/admin/requests", {
                params: {
                    type,
                    status,
                    page,
                    limit,
                },
            });
            return res.data;
        },

        updateRequestStatus: async (
            id: number,
            status: RequestStatus,
            comment?: string
        ): Promise<Request> => {
            const res = await api.patch<Request>(`/api/admin/requests/${id}`, { status, comment });
            return res.data;
        },
    };
}

export const requestService = new RequestService();