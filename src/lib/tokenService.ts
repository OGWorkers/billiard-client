// Access-токен хранится только в памяти (не в localStorage), чтобы он не
// переживал перезагрузку и не лежал в персистентном хранилище. Сессия
// восстанавливается через refresh-cookie (HttpOnly) при загрузке приложения.
//
// Состояние держим на globalThis, а не в module-scope: бандлер может создать
// несколько экземпляров модуля (разные пути импорта / RSC-слои), и тогда
// обычная переменная у каждого экземпляра была бы своя.
type TokenStore = {
  accessToken: string | null;
  listeners: Set<() => void>;
};

const STORE_KEY = "__billiardTokenStore";

function getStore(): TokenStore {
  const g = globalThis as typeof globalThis & { [STORE_KEY]?: TokenStore };
  if (!g[STORE_KEY]) {
    g[STORE_KEY] = { accessToken: null, listeners: new Set() };
  }
  return g[STORE_KEY];
}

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
  getStore().listeners.forEach((listener) => listener());
}

export const tokenService = {
  get: () => getStore().accessToken,

  set: (token: string) => {
    getStore().accessToken = token;
    notifyTokenListeners();
  },

  clear: () => {
    getStore().accessToken = null;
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
    const { listeners } = getStore();
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },
};