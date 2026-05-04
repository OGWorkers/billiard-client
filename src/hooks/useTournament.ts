import { useCallback, useEffect, useState } from "react";
import { tournamentService } from "@/services/tournamentsService";
import type { Tournament } from "@/types/tournament";

export const useTournament = (idOrSlug: number | string | null) => {
  const [tournament, setTournament] = useState<Tournament | null | undefined>(undefined);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (idOrSlug == null || String(idOrSlug).trim() === "") {
      setTournament(null);
      return;
    }

    setTournament(undefined);
    setError(null);

    try {
      const data = await tournamentService.getById(idOrSlug);
      setTournament(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Ошибка загрузки");
      setTournament(null);
    }
  }, [idOrSlug]);

  useEffect(() => {
    // This hook intentionally loads data when id changes.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load();
  }, [load]);

  return { tournament, setTournament, error, reload: load };
};