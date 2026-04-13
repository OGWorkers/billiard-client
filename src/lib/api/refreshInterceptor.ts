import { api } from "../api";
import { tokenService } from "../tokenService";

let isSetup = false;

export function setupRefreshInterceptor() {
    if (isSetup) return;
    isSetup = true;

    api.interceptors.response.use(
        (res) => res,
        async (error) => {
            const original = error.config;
            const status = error.response?.status;

            if (!original) {
                return Promise.reject(error);
            }

            if (status === 401 && !original._retry) {
                if (typeof original.url === "string" && original.url.includes("/auth/refresh")) {
                    return Promise.reject(error);
                }

                original._retry = true;

                try {
                    const res = await api.post("/auth/refresh");

                    const token = res.data.accessToken;

                    tokenService.set(token);

                    original.headers = original.headers ?? {};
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