import { api } from "../api";
import { tokenService } from "../tokenService";

let refreshPromise: Promise<string> | null = null;

export function refreshAccessTokenSingleFlight(): Promise<string> {
  if (!refreshPromise) {
    refreshPromise = api
      .post<{ accessToken?: string }>("/auth/refresh")
      .then(({ data }) => {
        const token = data?.accessToken?.trim();
        if (!token) {
          throw new Error("Refresh response does not contain accessToken");
        }

        tokenService.set(token);
        return token;
      })
      .finally(() => {
        refreshPromise = null;
      });
  }

  return refreshPromise;
}