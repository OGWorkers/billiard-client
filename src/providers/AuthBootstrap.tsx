"use client";

import { useEffect } from "react";
import { useUserAuth } from "@/hooks/useUserAuth";
import { setupInterceptors } from "@/lib/api/interceptors";
import { setupRefreshInterceptor } from "@/lib/api/refreshInterceptor";

export function AuthBootstrap({ children }: { children: React.ReactNode }) {
  const { init } = useUserAuth();

  useEffect(() => {
    setupInterceptors();
    setupRefreshInterceptor();
    init();
  }, []);

  return children;
}