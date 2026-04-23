"use client";

import { useState } from "react";
import "@/styles/tournaments/TournamentFilters.css";
import {
  defaultTournamentFilterState,
  isDefaultTournamentFilterState,
  type TournamentFilterState,
  type TournamentStatusFilter,
} from "@/types/tournamentFilters";

export type { TournamentFilterState, TournamentStatusFilter };

type TournamentFiltersProps = {
  value: TournamentFilterState;
  onChange: (next: TournamentFilterState) => void;
  filteredCount: number;
  totalCount: number;
};

const STATUS_OPTIONS: { id: TournamentStatusFilter; label: string }[] = [
  { id: "all", label: "Все" },
  { id: "upcoming", label: "Предстоит" },
  { id: "ongoing", label: "В процессе" },
  { id: "finished", label: "Завершен" },
];

function IconFilter() {
  return (
    <svg className="tournament-filters__head-icon" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M4 6h16M7 12h10M10 18h4"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
      />
    </svg>
  );
}

function IconSearch() {
  return (
    <svg className="tournament-filters__input-icon" viewBox="0 0 24 24" fill="none" aria-hidden>
      <circle cx="11" cy="11" r="6.5" stroke="currentColor" strokeWidth="1.65" />
      <path d="M16.5 16.5L21 21" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" />
    </svg>
  );
}

function IconBuilding() {
  return (
    <svg className="tournament-filters__input-icon" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M4 21V8l8-4 8 4v13M9 21v-5h6v5"
        stroke="currentColor"
        strokeWidth="1.65"
        strokeLinejoin="round"
      />
      <path d="M9 12h2M13 12h2M9 15h2M13 15h2" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}

function IconCalendar() {
  return (
    <svg className="tournament-filters__section-icon" viewBox="0 0 24 24" fill="none" aria-hidden>
      <rect x="3" y="5" width="18" height="16" rx="2" stroke="currentColor" strokeWidth="1.65" />
      <path d="M3 10h18M8 3v4M16 3v4" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" />
    </svg>
  );
}

function IconChevronMobile() {
  return (
    <svg className="tournament-filters__chevron" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M6 9l6 6 6-6"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function TournamentFilters({
  value,
  onChange,
  filteredCount,
  totalCount,
}: TournamentFiltersProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const filtersBodyId = "tournament-filters-body";

  function patch(partial: Partial<TournamentFilterState>) {
    onChange({ ...value, ...partial });
  }

  return (
    <aside
      className={[
        "tournament-filters",
        mobileOpen ? "tournament-filters--mobile-open" : "tournament-filters--mobile-collapsed",
      ].join(" ")}
      aria-label="Фильтры списка турниров"
    >
      <div className="card tournament-filters__surface">
        <div className="tournament-filters__top-row">
          <div className="tournament-filters__head">
            <IconFilter />
            <div className="tournament-filters__head-text">
              <h2 className="tournament-filters__title">Фильтрация</h2>
              
            </div>
          </div>
          <button
            type="button"
            className="tournament-filters__mobile-toggle"
            aria-expanded={mobileOpen}
            aria-controls={filtersBodyId}
            onClick={() => setMobileOpen((v) => !v)}
          >
            <span className="tournament-filters__mobile-toggle-text">
              {mobileOpen ? "Свернуть" : "Развернуть"}
            </span>
            <IconChevronMobile />
          </button>
        </div>

        <div className="tournament-filters__body" id={filtersBodyId}>
        <div className="tournament-filters__section">
          <p className="tournament-filters__section-label" id="tournament-filters-status">
            Статус
          </p>
          <div
            className="tournament-filters__status"
            role="group"
            aria-labelledby="tournament-filters-status"
          >
            {STATUS_OPTIONS.map((opt) => {
              const active = value.status === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  className={["tournament-filters__pill", active ? "tournament-filters__pill--active" : ""]
                    .filter(Boolean)
                    .join(" ")}
                  aria-pressed={active}
                  onClick={() => patch({ status: opt.id })}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="tournament-filters__section">
          <label className="tournament-filters__field">
            <span className="tournament-filters__field-label">Название</span>
            <span className="tournament-filters__field-control">
              <IconSearch />
              <input
                className="tournament-filters__input"
                type="text"
                inputMode="search"
                placeholder="Например, Кубок весны"
                value={value.titleQuery}
                onChange={(e) => patch({ titleQuery: e.target.value })}
                autoComplete="off"
              />
            </span>
          </label>

          <label className="tournament-filters__field">
            <span className="tournament-filters__field-label">Организатор</span>
            <span className="tournament-filters__field-control">
              <IconBuilding />
              <input
                className="tournament-filters__input"
                type="text"
                inputMode="search"
                placeholder="Название клуба"
                value={value.organizerQuery}
                onChange={(e) => patch({ organizerQuery: e.target.value })}
                autoComplete="off"
              />
            </span>
          </label>
        </div>

        <div className="tournament-filters__section tournament-filters__section--dates">
          <div className="tournament-filters__section-head">
            <IconCalendar />
            <span className="tournament-filters__section-label tournament-filters__section-label--inline">
              Дата начала турнира
            </span>
          </div>
          <div className="tournament-filters__dates">
            <label className="tournament-filters__date">
              <span className="tournament-filters__date-hint">С</span>
              <input
                className="tournament-filters__input tournament-filters__input--date"
                type="date"
                value={value.dateFrom}
                onChange={(e) => patch({ dateFrom: e.target.value })}
              />
            </label>
            <label className="tournament-filters__date">
              <span className="tournament-filters__date-hint">По</span>
              <input
                className="tournament-filters__input tournament-filters__input--date"
                type="date"
                value={value.dateTo}
                onChange={(e) => patch({ dateTo: e.target.value })}
              />
            </label>
          </div>
        </div>

        {!isDefaultTournamentFilterState(value) ? (
          <button
            type="button"
            className="tournament-filters__reset-all"
            onClick={() => onChange(defaultTournamentFilterState())}
          >
            Сбросить фильтры
          </button>
        ) : null}
        </div>
      </div>
    </aside>
  );
}
