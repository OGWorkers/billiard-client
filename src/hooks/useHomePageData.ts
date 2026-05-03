"use client";

import { useCallback, useEffect, useState } from "react";
import {
  homeService,
  initialHomeDataState,
  initialHomeErrorState,
  initialHomeLoadingState,
  type HomeDataState,
  type HomeErrorState,
  type HomeLoadingState,
} from "@/services/homeService";

type UseHomePageDataResult = {
  data: HomeDataState;
  errors: HomeErrorState;
  loading: HomeLoadingState;
  reload: () => Promise<void>;
};

const loadedHomeState: HomeLoadingState = {
  tournaments: false,
  clubs: false,
  players: false,
  sponsors: false,
  featured: false,
  announcements: false,
};

export function useHomePageData(): UseHomePageDataResult {
  const [data, setData] = useState<HomeDataState>(initialHomeDataState);
  const [errors, setErrors] = useState<HomeErrorState>(initialHomeErrorState);
  const [loading, setLoading] = useState<HomeLoadingState>(initialHomeLoadingState);

  const loadHomeData = useCallback(async () => {
    setLoading(initialHomeLoadingState);
    setErrors(initialHomeErrorState);
    try {
      const result = await homeService.loadHomePageData();
      setData(result.data);
      setErrors(result.errors);
    } finally {
      setLoading(loadedHomeState);
    }
  }, []);

  useEffect(() => {
    let active = true;

    const run = async () => {
      setLoading(initialHomeLoadingState);
      setErrors(initialHomeErrorState);
      try {
        const result = await homeService.loadHomePageData();
        if (!active) return;
        setData(result.data);
        setErrors(result.errors);
      } finally {
        if (active) {
          setLoading(loadedHomeState);
        }
      }
    };

    void run();

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;

    const refreshTopPlayers = async () => {
      try {
        const latest = await homeService.refreshTopPlayers();
        if (!cancelled) {
          setData((prev) => ({ ...prev, topPlayers: latest }));
        }
      } catch {
      }
    };

    const onVisibility = () => {
      if (document.visibilityState === "visible") {
        void refreshTopPlayers();
      }
    };

    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      cancelled = true;
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return {
    data,
    errors,
    loading,
    reload: loadHomeData,
  };
}
