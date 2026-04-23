"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useUserAuth } from "@/hooks/useUserAuth";

type UseRequireAuthOptions = {
  redirectTo?: string;
};

export function useRequireAuth(options?: UseRequireAuthOptions) {
  const { redirectTo = "/login" } = options ?? {};
  const router = useRouter();
  const { user, initialized, isAuthorized } = useUserAuth();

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
