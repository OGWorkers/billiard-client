"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import "@/styles/tables/Pagination.css";

type PaginationProps = {
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  ariaLabel?: string;
  customClass?: string;
};

/** Сколько соседей слева/справа от текущей страницы в «окне». */
const SIBLING_COUNT = 2;
/** При totalPages ≤ этого числа показываем все страницы без многоточия. */
const MAX_PAGES_ALL_VISIBLE = 4;

type PaginationSlot = { kind: "page"; page: number } | { kind: "ellipsis"; id: string };

function buildPaginationSlots(current: number, total: number): PaginationSlot[] {
  if (total <= MAX_PAGES_ALL_VISIBLE) {
    return Array.from({ length: total }, (_, i) => ({ kind: "page" as const, page: i + 1 }));
  }

  const pages = new Set<number>();
  pages.add(1);
  pages.add(total);
  for (let i = current - SIBLING_COUNT; i <= current + SIBLING_COUNT; i++) {
    if (i >= 1 && i <= total) pages.add(i);
  }

  const sorted = [...pages].sort((a, b) => a - b);
  const slots: PaginationSlot[] = [];

  for (let i = 0; i < sorted.length; i++) {
    const p = sorted[i];
    if (i > 0 && p - sorted[i - 1] > 1) {
      slots.push({ kind: "ellipsis", id: `gap-${sorted[i - 1]}-${p}` });
    }
    slots.push({ kind: "page", page: p });
  }

  return slots;
}

export default function Pagination({ page, totalPages, onPageChange, ariaLabel = "Пагинация", customClass }: PaginationProps) {
  const total = Math.max(1, totalPages);
  const currentPage = Math.min(Math.max(1, page), total);
  const slots = buildPaginationSlots(currentPage, total);
  const canPrev = currentPage > 1;
  const canNext = currentPage < total;

  return (
    <nav className={`app-pagination ${customClass ?? ""}`.trim()} aria-label={ariaLabel}>
      <button
        type="button"
        className="app-pagination__arrow"
        disabled={!canPrev}
        onClick={() => onPageChange(currentPage - 1)}
        aria-label="Предыдущая страница"
      >
        <ChevronLeft size={20} strokeWidth={2} aria-hidden />
      </button>

      {slots.map((slot) =>
        slot.kind === "ellipsis" ? (
          <span key={slot.id} className="app-pagination__ellipsis" aria-hidden="true">
            …
          </span>
        ) : (
          <button
            key={slot.page}
            type="button"
            className={slot.page === currentPage ? "app-pagination__page app-pagination__page--active" : "app-pagination__page"}
            onClick={() => onPageChange(slot.page)}
            aria-current={slot.page === currentPage ? "page" : undefined}
          >
            {slot.page}
          </button>
        ),
      )}

      <button
        type="button"
        className="app-pagination__arrow"
        disabled={!canNext}
        onClick={() => onPageChange(currentPage + 1)}
        aria-label="Следующая страница"
      >
        <ChevronRight size={20} strokeWidth={2} aria-hidden />
      </button>
    </nav>
  );
}
