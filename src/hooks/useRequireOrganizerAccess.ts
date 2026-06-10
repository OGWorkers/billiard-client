"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useRequireAuth } from "@/hooks/useRequireAuth";
import { hasOrganizerAccess } from "@/utils/organizerAccess";

type Options = {
  redirectTo?: string;
};

export function useRequireOrganizerAccess(options: Options = {}) {
  const redirectTo = options.redirectTo ?? "/profile/subscription";
  const router = useRouter();
  const auth = useRequireAuth();
  const { user, initialized, isAuthorized } = auth;
  const hasAccess = hasOrganizerAccess(user);

  useEffect(() => {
    if (!initialized || !isAuthorized) return;
    if (!hasAccess) {
      router.replace(redirectTo);
    }
  }, [initialized, isAuthorized, hasAccess, router, redirectTo]);

  return {
    ...auth,
    hasAccess,
  };
}
