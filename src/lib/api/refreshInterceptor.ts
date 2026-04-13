import { api } from "../api";
import { tokenService } from "../tokenService";

export function setupRefreshInterceptor() {
    api.interceptors.response.use(
        (res) => res,
        async (error) => {
            const original = error.config;

            if (error.response?.status === 401 && !original._retry) {
                original._retry = true;

                try {
                    const res = await api.post("/auth/refresh");

                    const token = res.data.accessToken;

                    tokenService.set(token);

                    original.headers.Authorization = `Bearer ${token}`;

                    return api(original);
                } catch {
                    tokenService.clear();
                    window.location.href = "/login";
                }
            }

            return Promise.reject(error);
        }
    );
}