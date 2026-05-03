"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useUserAuth } from "@/hooks/useUserAuth";
import { userService } from "@/services/userService";
import type { User } from "@/types/user";
import { parseNumericRouteParam } from "@/utils/routeParams";
import { getUserErrorMessage } from "@/utils/userError";

export type PublicProfileByIdState =
  | { phase: "loading" }
  | { phase: "invalid_route" }
  | { phase: "error"; message: string }
  | { phase: "not_found" }
  | { phase: "ready"; player: User; showEditProfileButton: boolean };

export function usePublicProfileById(
  routeParamId: string | string[] | undefined,
): PublicProfileByIdState {
  const { user: authUser } = useUserAuth();
  const profileId = useMemo(
    () => parseNumericRouteParam(routeParamId),
    [routeParamId],
  );

  const [player, setPlayer] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (profileId === null) {
      setPlayer(null);
      setErrorMessage(null);
      setLoading(false);
      return;
    }

    let cancelled = false;
    setLoading(true);
    setErrorMessage(null);

    void (async () => {
      try {
        const data = await userService.getById(profileId);
        if (cancelled) return;
        setPlayer(data);
      } catch (err: unknown) {
        if (!cancelled) {
          setPlayer(null);
          setErrorMessage(
            getUserErrorMessage(err, "Не удалось загрузить профиль."),
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [profileId]);

  const refreshPlayer = useCallback(async () => {
    if (profileId === null) return;
    try {
      const data = await userService.getById(profileId);
      if (data) setPlayer(data);
    } catch {
    }
  }, [profileId]);

  useEffect(() => {
    if (profileId === null) return;

    const onVisibility = () => {
      if (document.visibilityState === "visible") void refreshPlayer();
    };

    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [profileId, refreshPlayer]);

  return useMemo((): PublicProfileByIdState => {
    if (profileId === null) {
      return { phase: "invalid_route" };
    }
    if (loading) {
      return { phase: "loading" };
    }
    if (errorMessage) {
      return { phase: "error", message: errorMessage };
    }
    if (!player) {
      return { phase: "not_found" };
    }
    const showEditProfileButton = Boolean(
      authUser && authUser.id === player.id,
    );
    return {
      phase: "ready",
      player,
      showEditProfileButton,
    };
  }, [profileId, loading, errorMessage, player, authUser]);
}
