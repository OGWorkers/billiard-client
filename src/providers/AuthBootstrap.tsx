"use client";

import { useEffect } from "react";
import { useUserAuth } from "@/hooks/useUserAuth";
import { setupInterceptors } from "@/lib/api/interceptors";
import { setupRefreshInterceptor } from "@/lib/api/refreshInterceptor";
import { realtimeClient } from "@/lib/realtime/wsClient";

// Register interceptors at module load, before child effects can fire API calls.
setupInterceptors();
setupRefreshInterceptor();

// Чистим устаревший access-токен из localStorage (раньше он там хранился; теперь
// токен живёт только в памяти). Одноразовая миграция для старых сессий.
if (typeof window !== "undefined") {
  try {
    window.localStorage.removeItem("access_token");
  } catch {
    // localStorage недоступен — игнорируем
  }
}

export function AuthBootstrap({ children }: { children: React.ReactNode }) {
  const { init, initialized, isAuthorized } = useUserAuth();

  useEffect(() => {
    init();
  }, [init]);

  useEffect(() => {
    if (!initialized) return;

    if (isAuthorized) {
      realtimeClient.connect();
      return;
    }

    realtimeClient.disconnect();
  }, [initialized, isAuthorized]);

  useEffect(() => {
    return () => {
      realtimeClient.disconnect();
    };
  }, []);

  return children;
}