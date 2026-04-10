import type { TournamentStatus } from "@/types/tournaments";

import "./tournament-filters.css";

export type TournamentFilterValue = TournamentStatus | "all";

type TournamentFiltersProps = {
  value: TournamentFilterValue;
  onChange: (nextFilter: TournamentFilterValue) => void;
};

const filterOptions: Array<{ value: TournamentFilterValue; label: string }> = [
  { value: "all", label: "Все" },
  { value: "upcoming", label: "Скоро" },
  { value: "live", label: "Идет" },
  { value: "finished", label: "Завершен" },
];

export function TournamentFilters({ value, onChange }: TournamentFiltersProps) {
  return (
    <div className="tournament-filters">
      {filterOptions.map((option) => (
        <button
          key={option.value}
          type="button"
          className={`tournament-filters__button ${
            value === option.value ? "tournament-filters__button_active" : ""
          }`}
          onClick={() => onChange(option.value)}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
