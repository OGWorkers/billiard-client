"use client";

import { useSyncExternalStore } from "react";
import { tokenService } from "@/lib/tokenService";
import { useAuth } from "@/store/authStore";
import type { User } from "@/types/user";

type UseUserAuthResult = {
  user: User | null;
  userId: number | null;
  initialized: boolean;
  loading: boolean;
  hasToken: boolean;
  isLoggedIn: boolean;
  isAuthorized: boolean;
  isGuest: boolean;
  isPhysical: boolean;
  isJuridical: boolean;
  // isAdmin: boolean;
  login: (phone: string, password: string) => Promise<void>;
  logout: () => void;
  init: () => Promise<void>;
  setUser: (user: User | null) => void;
};

export function useUserAuth(): UseUserAuthResult {
  const user = useAuth((s) => s.user);
  const initialized = useAuth((s) => s.initialized);
  const loading = useAuth((s) => s.loading);
  const login = useAuth((s) => s.login);
  const logout = useAuth((s) => s.logout);
  const init = useAuth((s) => s.init);

  // Реактивная подписка на access-токен (он живёт в памяти и ставится асинхронно
  // при init/refresh/login), иначе isAuthorized ловит устаревшее значение.
  const hasToken = useSyncExternalStore(
    tokenService.subscribe,
    () => Boolean(tokenService.get()),
    () => false,
  );
  const isLoggedIn = Boolean(user);
  const isAuthorized = initialized && isLoggedIn && hasToken;
  const isGuest = initialized && !isAuthorized;
  const isPhysical = user?.type === "physical";
  const isJuridical = user?.type === "juridical";
  const userId = user?.id ?? null;

  return {
    user,
    userId,
    initialized,
    loading,
    hasToken,
    isLoggedIn,
    isAuthorized,
    isGuest,
    isPhysical,
    isJuridical,
    login,
    logout,
    init,
    setUser: (nextUser) => {
      useAuth.setState({ user: nextUser });
    },
  };
}
