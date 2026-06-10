"use client";

import { useCallback, useEffect, useState } from "react";
import { tournamentService } from "@/services/tournamentsService";
import type { TournamentListItem } from "@/types/tournament";

export const CALENDAR_PLAN_PAGE_SIZE = 50;

export function yearDateRange(year: number): { dateFrom: string; dateTo: string } {
  return {
    dateFrom: `${year}-01-01`,
    dateTo: `${year}-12-31`,
  };
}

type UseCalendarPlanClientResult = {
  rows: TournamentListItem[];
  totalCount: number;
  loading: boolean;
  error: string | null;
  page: number;
  totalPages: number;
  setPage: (page: number) => void;
  dateFrom: string;
  dateTo: string;
  setDateFrom: (value: string) => void;
  setDateTo: (value: string) => void;
  hasActiveDateFilter: boolean;
  reload: () => void;
};

export function useCalendarPlanClient(planYear: number): UseCalendarPlanClientResult {
  const defaultRange = yearDateRange(planYear);

  const [rows, setRows] = useState<TournamentListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [totalCount, setTotalCount] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [page, setPage] = useState(1);
  const [dateFrom, setDateFrom] = useState(defaultRange.dateFrom);
  const [dateTo, setDateTo] = useState(defaultRange.dateTo);

  const hasActiveDateFilter =
    dateFrom !== defaultRange.dateFrom || dateTo !== defaultRange.dateTo;

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await tournamentService.getAllPaginated({
        page,
        limit: CALENDAR_PLAN_PAGE_SIZE,
        dateFrom: dateFrom.trim() || undefined,
        dateTo: dateTo.trim() || undefined,
        sort: "startDate",
        order: "desc",
      });

      setRows(response.data);
      setTotalCount(response.meta.total);
      setTotalPages(Math.max(response.meta.totalPages, 1));

      if (response.meta.page > response.meta.totalPages && response.meta.totalPages > 0) {
        setPage(response.meta.totalPages);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Ошибка загрузки");
      setRows([]);
      setTotalCount(0);
      setTotalPages(1);
    } finally {
      setLoading(false);
    }
  }, [dateFrom, dateTo, page]);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    setPage(1);
  }, [dateFrom, dateTo]);

  return {
    rows,
    totalCount,
    loading,
    error,
    page,
    totalPages,
    setPage,
    dateFrom,
    dateTo,
    setDateFrom,
    setDateTo,
    hasActiveDateFilter,
    reload: load,
  };
}
