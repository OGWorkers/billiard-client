"use client";

import { useEffect } from "react";
import { useUserAuth } from "@/hooks/useUserAuth";
import { setupInterceptors } from "@/lib/api/interceptors";
import { setupRefreshInterceptor } from "@/lib/api/refreshInterceptor";
import { realtimeClient } from "@/lib/realtime/wsClient";

export function AuthBootstrap({ children }: { children: React.ReactNode }) {
  const { init, initialized, isAuthorized } = useUserAuth();

  useEffect(() => {
    setupInterceptors();
    setupRefreshInterceptor();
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