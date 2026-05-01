import { api } from "../api";
import { tokenService } from "../tokenService";

let isSetup = false;

function isAdminLoginPath(url: string | undefined): boolean {
  if (!url) return false;
  return url === "/admin/login" || url.endsWith("/admin/login");
}

/** Запросы к админ API (401 обрабатываем отдельно в refresh-интерсепторе). */
export function isAdminApiPath(url: string | undefined): boolean {
  if (!url) return false;
  return url.includes("/admin/") && !isAdminLoginPath(url);
}

function shouldAttachAuth(url: string): boolean {
  if (isAdminLoginPath(url)) return false;
  if (url.endsWith("/auth/login") || url.endsWith("/auth/register")) return false;
  return true;
}

export function setupInterceptors() {
  if (isSetup) return;
  isSetup = true;

  api.interceptors.request.use((config) => {
    const url = typeof config.url === "string" ? config.url : "";
    const token = tokenService.get();

    if (token && shouldAttachAuth(url)) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  });
}
