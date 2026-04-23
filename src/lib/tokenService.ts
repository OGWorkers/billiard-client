const ACCESS_TOKEN_KEY = "access_token";

const canUseLocalStorage = () =>
  typeof window !== "undefined" && typeof window.localStorage !== "undefined";

export const tokenService = {
  get: () => {
    if (!canUseLocalStorage()) return null;
    return window.localStorage.getItem(ACCESS_TOKEN_KEY);
  },

  set: (token: string) => {
    if (!canUseLocalStorage()) return;
    window.localStorage.setItem(ACCESS_TOKEN_KEY, token);
  },

  clear: () => {
    if (!canUseLocalStorage()) return;
    window.localStorage.removeItem(ACCESS_TOKEN_KEY);
  },
};