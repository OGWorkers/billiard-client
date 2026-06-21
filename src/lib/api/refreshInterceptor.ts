import { api } from "../api";
import { tokenService } from "../tokenService";
import { isAdminApiPath, isPublicAuthPath } from "./interceptors";
import { refreshAccessTokenSingleFlight } from "./refreshSession";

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
        const reqUrl = typeof original.url === "string" ? original.url : "";
        if (isPublicAuthPath(reqUrl)) {
          return Promise.reject(error);
        }
        if (reqUrl.includes("/auth/refresh")) {
          return Promise.reject(error);
        }

        const isAdmin = isAdminApiPath(reqUrl);
        original._retry = true;

        try {
          const token = await refreshAccessTokenSingleFlight();

          original.headers = original.headers ?? {};
          original.headers.Authorization = `Bearer ${token}`;

          return api(original);
        } catch {
          tokenService.clear();
          if (typeof window !== "undefined") {
            window.location.href = isAdmin ? "/admin/login" : "/login";
          }
        }
      }

      return Promise.reject(error);
    },
  );
}
