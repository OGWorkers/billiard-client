"use client";

import { useEffect } from "react";
import { useAuth } from "@/store/authStore";
import { setupInterceptors } from "@/lib/api/interceptors";
import { setupRefreshInterceptor } from "@/lib/api/refreshInterceptor";

export function AuthBootstrap({ children }: { children: React.ReactNode }) {
  const init = useAuth((s) => s.init);

  useEffect(() => {
    setupInterceptors();
    setupRefreshInterceptor();
    init();
  }, []);

  return children;
}