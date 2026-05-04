const ACCESS_TOKEN_KEY = "access_token";

const canUseLocalStorage = () =>
  typeof window !== "undefined" && typeof window.localStorage !== "undefined";

const tokenListeners = new Set<() => void>();

function notifyTokenListeners() {
  if (!canUseLocalStorage()) return;
  tokenListeners.forEach((listener) => listener());
}

export const tokenService = {
  get: () => {
    if (!canUseLocalStorage()) return null;
    return window.localStorage.getItem(ACCESS_TOKEN_KEY);
  },

  set: (token: string) => {
    if (!canUseLocalStorage()) return;
    window.localStorage.setItem(ACCESS_TOKEN_KEY, token);
    notifyTokenListeners();
  },

  clear: () => {
    if (!canUseLocalStorage()) return;
    window.localStorage.removeItem(ACCESS_TOKEN_KEY);
    notifyTokenListeners();
  },

  /** Для `useSyncExternalStore`: обновление при смене токена в этой же вкладке. */
  subscribe: (listener: () => void) => {
    tokenListeners.add(listener);
    return () => {
      tokenListeners.delete(listener);
    };
  },
};