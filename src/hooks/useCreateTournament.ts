"use client";

import { useCallback, useEffect, useState } from "react";
import { tournamentService } from "@/services/tournamentsService";
import { clubService } from "@/services/clubService";
import type { ClubListItem } from "@/types/club";
import { useRouter } from "next/navigation";
import { getUserErrorMessage } from "@/utils/userError";
import type {
  BilliardType,
  BracketType,
  MatchRule,
  TournamentScale,
} from "@/types/tournament";

export function useCreateTournament(userId?: number) {
  const [clubs, setClubs] = useState<ClubListItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  const loadClubs = useCallback(async () => {
    if (!userId) return;

    try {
      const data = await clubService.getAll(userId);
      setClubs(data);
    } catch (e) {
      setError(getUserErrorMessage(e, "Не удалось загрузить список клубов."));
    }
  }, [userId]);

  useEffect(() => {
    void loadClubs();
  }, [loadClubs]);

  async function createTournament(payload: {
    title: string;
    description: string;
    billiardType: BilliardType;
    scale: TournamentScale;
    clubId: number;
    branchId: number;
    startDate?: string;
    coverUrl?: string;
    bracket: {
      type: BracketType;
      matchesRule: MatchRule;
      targetValue: number;
      hasThirdPlace: boolean;
    };
  }) {
    setLoading(true);
    setError(null);

    try {
      await tournamentService.create(payload);
      router.push("/tournaments")
    } catch (e) {
      setError(getUserErrorMessage(e, "Не удалось создать турнир."));
      throw e;
    } finally {
      setLoading(false);
    }
  }

  return {
    clubs,
    loading,
    error,
    createTournament,
  };
}