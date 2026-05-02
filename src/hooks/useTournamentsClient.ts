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
const SEARCH_DEBOUNCE_MS = 300;

export function useTournamentsClient(
  searchQuery: string
): UseTournamentsClientResultProps {
  const [tournaments, setTournaments] = useState<TournamentListItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [totalCount, setTotalCount] = useState(0);
  const [totalPages, setTotalPages] = useState(1);

  const [filters, setFilters] = useState<TournamentFilterState>(
    defaultTournamentFilterState()
  );

  const [page, setPage] = useState(1);
  const [debouncedSearch, setDebouncedSearch] = useState(searchQuery);

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      setDebouncedSearch(searchQuery);
    }, SEARCH_DEBOUNCE_MS);

    return () => clearTimeout(timeoutId);
  }, [searchQuery]);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await tournamentService.getAllPaginated({
        page,
        limit: pageSize,
        status: filters.status,
        search: debouncedSearch,
        dateFrom: filters.dateFrom,
        dateTo: filters.dateTo,
      });

      setTournaments(response.data);
      setTotalCount(response.meta.total);
      setTotalPages(Math.max(response.meta.totalPages, 1));

      if (response.meta.page > response.meta.totalPages && response.meta.totalPages > 0) {
        setPage(response.meta.totalPages);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Ошибка загрузки");
      setTournaments([]);
      setTotalCount(0);
      setTotalPages(1);
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, filters.dateFrom, filters.dateTo, filters.status, page]);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, filters.dateFrom, filters.dateTo, filters.status]);

  const filteredCount = useMemo(() => totalCount, [totalCount]);

  return {
    data: tournaments,
    filteredCount,
    totalCount,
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