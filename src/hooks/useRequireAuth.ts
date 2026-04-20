"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/store/authStore";
import { tokenService } from "@/lib/tokenService";

type UseRequireAuthOptions = {
  redirectTo?: string;
};

export function useRequireAuth(options?: UseRequireAuthOptions) {
  const { redirectTo = "/login" } = options ?? {};
  const router = useRouter();
  const user = useAuth((s) => s.user);
  const initialized = useAuth((s) => s.initialized);
  const hasToken = Boolean(tokenService.get());
  const isAuthorized = Boolean(user) && hasToken;

  useEffect(() => {
    if (initialized && !isAuthorized) {
      router.replace(redirectTo);
    }
  }, [initialized, isAuthorized, router, redirectTo]);

  return {
    user,
    initialized,
    isAuthorized,
  };
}
