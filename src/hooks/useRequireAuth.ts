"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/store/authStore";

type UseRequireAuthOptions = {
  redirectTo?: string;
};

export function useRequireAuth(options?: UseRequireAuthOptions) {
  const { redirectTo = "/login" } = options ?? {};
  const router = useRouter();
  const user = useAuth((s) => s.user);
  const initialized = useAuth((s) => s.initialized);

  useEffect(() => {
    if (initialized && !user) {
      router.replace(redirectTo);
    }
  }, [initialized, user, router, redirectTo]);

  return {
    user,
    initialized,
    isAuthorized: Boolean(user),
  };
}
