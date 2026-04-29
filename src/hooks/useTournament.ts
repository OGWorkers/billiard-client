import { useCallback, useEffect, useState } from "react";
import { tournamentService } from "@/services/tournamentsService";
import type { Tournament } from "@/types/tournament";

export const useTournament = (id: number | null) => {
  const [tournament, setTournament] = useState<Tournament | null | undefined>(undefined);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (id === null) {
      setTournament(null);
      return;
    }

    setTournament(undefined);
    setError(null);

    try {
      const data = await tournamentService.getById(id);
      setTournament(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Ошибка загрузки");
      setTournament(null);
    }
  }, [id]);

  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [load]);

  return { tournament, setTournament, error, reload: load };
};