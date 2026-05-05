const ACCESS_TOKEN_KEY = "access_token";

const canUseLocalStorage = () =>
  typeof window !== "undefined" && typeof window.localStorage !== "undefined";

const tokenListeners = new Set<() => void>();

function parseJwtPayload(token: string): { exp?: number } | null {
  try {
    const parts = token.split(".");
    if (parts.length < 2) return null;

    const base64Url = parts[1];
    const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64 + "=".repeat((4 - (base64.length % 4)) % 4);
    const decoded = atob(padded);
    return JSON.parse(decoded) as { exp?: number };
  } catch {
    return null;
  }
}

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

  isExpired: (token: string, leewaySeconds = 30) => {
    const payload = parseJwtPayload(token);
    const exp = payload?.exp;
    if (!exp) return false;

    const now = Math.floor(Date.now() / 1000);
    return exp - leewaySeconds <= now;
  },

  /** Для `useSyncExternalStore`: обновление при смене токена в этой же вкладке. */
  subscribe: (listener: () => void) => {
    tokenListeners.add(listener);
    return () => {
      tokenListeners.delete(listener);
    };
  },
};