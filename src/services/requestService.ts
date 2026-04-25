import { api } from "@/lib/api";
import { Request } from "@/types/request";

export const RequestService = {
    admin: {
        getRequests: async (): Promise<Request[]> => {
            const response = await api.get("/admin/requests");
            return response.data;
        }
    }
};