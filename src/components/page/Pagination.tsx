"use client";

import "@/styles/Pagination.css";

type PaginationProps = {
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  ariaLabel?: string;
  customClass?: string;
};

export default function Pagination({ page, totalPages, onPageChange, ariaLabel = "Пагинация", customClass }: PaginationProps) {
  if (totalPages <= 1) {
    return null;
  }

  const pageNumbers = Array.from({ length: totalPages }, (_, idx) => idx + 1);

  return (
    <nav className={`app-pagination ${customClass}`} aria-label={ariaLabel}>
      {pageNumbers.map((num) => (
        <button
          key={num}
          type="button"
          className={num === page ? "app-pagination__page app-pagination__page--active" : "app-pagination__page"}
          onClick={() => onPageChange(num)}
        >
          {num}
        </button>
      ))}
    </nav>
  );
}
