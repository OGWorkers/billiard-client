import { api } from "../api";
import { tokenService } from "../tokenService";

let isSetup = false;

function isAdminLoginPath(url: string | undefined): boolean {
  if (!url) return false;
  return url === "/admin/login" || url.endsWith("/admin/login");
}

/** Логин/регистрация — 401 не должен запускать refresh и редирект. */
export function isPublicAuthPath(url: string | undefined): boolean {
  if (!url) return false;
  return (
    url.endsWith("/auth/login") ||
    url.endsWith("/auth/register") ||
    isAdminLoginPath(url)
  );
}

/** Запросы к админ API (401 обрабатываем отдельно в refresh-интерсепторе). */
export function isAdminApiPath(url: string | undefined): boolean {
  if (!url) return false;
  return url.includes("/admin/") && !isAdminLoginPath(url);
}

function shouldAttachAuth(url: string): boolean {
  return !isPublicAuthPath(url);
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
