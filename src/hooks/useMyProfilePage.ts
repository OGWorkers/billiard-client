"use client";

import { useMemo } from "react";
import { useRequireAuth } from "@/hooks/useRequireAuth";
import {
  getMyProfilePageView,
  type MyProfilePageView,
} from "@/lib/profilePageView";

export type { MyProfilePageView };

export function useMyProfilePage(): MyProfilePageView {
  const { user, initialized, isAuthorized } = useRequireAuth();

  return useMemo(
    () => getMyProfilePageView(initialized, isAuthorized, user),
    [initialized, isAuthorized, user],
  );
}
