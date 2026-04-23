"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { tournamentService } from "@/services/tournamentsService";
import type { TournamentListItem } from "@/types/tournament";
import type { TournamentFilterState } from "@/types/tournamentFilters";
import { defaultTournamentFilterState } from "@/types/tournamentFilters";

type UseTournamentsClientResultProps = {
  data: TournamentListItem[];
  filteredCount: number;
  totalCount: number;
  loading: boolean;
  error: string | null;

  page: number;
  setPage: (page: number) => void;

  filters: TournamentFilterState;
  setFilters: (value: TournamentFilterState) => void;

  reload: () => void;

  total: number;
};

const pageSize = 10;

export function useTournamentsClient(
  searchQuery: string
): UseTournamentsClientResultProps {
  const [tournaments, setTournaments] = useState<TournamentListItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [filters, setFilters] = useState<TournamentFilterState>(
    defaultTournamentFilterState()
  );

  const [page, setPage] = useState(1);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const data =
        filters.status === "all"
          ? await tournamentService.getAll()
          : await tournamentService.getFiltredByStatus(filters.status);
      setTournaments(data);
      setPage(1);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Ошибка загрузки");
    } finally {
      setLoading(false);
    }
  }, [filters.status]);

  useEffect(() => {
    void load();
  }, [load]);

  const filtered = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return tournaments;

    return tournaments.filter((tournament) =>
      tournament.title.toLowerCase().includes(q) ||
      tournament.description.toLowerCase().includes(q) ||
      tournament.club?.name?.toLowerCase().includes(q)
    );
  }, [tournaments, searchQuery]);

  const paged = useMemo(() => {
    return filtered.slice((page - 1) * pageSize, page * pageSize);
  }, [filtered, page]);

  const totalPages = useMemo(
    () => Math.max(1, Math.ceil(filtered.length / pageSize)),
    [filtered.length]
  );

  useEffect(() => {
    setPage(1);
  }, [searchQuery]);

  return {
    data: paged,
    filteredCount: filtered.length,
    totalCount: tournaments.length,
    loading,
    error,

    page,
    setPage,

    filters,
    setFilters,

    reload: load,

    total: totalPages,
  };
}