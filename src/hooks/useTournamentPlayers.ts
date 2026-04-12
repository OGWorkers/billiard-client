import { useEffect, useState } from "react";
import type { Tournament, TournamentPlayer } from "@/types/tournament";

export const useTournamentPlayers = (tournament: Tournament | null | undefined) => {
  const [players, setPlayers] = useState<TournamentPlayer[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!tournament) return;

    setLoading(true);
    setError(null);

    try {
      const list = tournament.players ?? [];
      setPlayers(list);
    } catch (e) {
      setError("Ошибка загрузки игроков");
      setPlayers([]);
    } finally {
      setLoading(false);
    }
  }, [tournament]);

  return { players, loading, error };
};