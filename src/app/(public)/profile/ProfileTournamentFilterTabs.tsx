"use client";

import { memo } from "react";
import type { TournamentSubTab } from "@/hooks/useProfileBodyTabs";

type Props = {
  showCreatedTab: boolean;
  activeMode: TournamentSubTab;
  onParticipating: () => void;
  onMine: () => void;
};

export const ProfileTournamentFilterTabs = memo(function ProfileTournamentFilterTabs({
  showCreatedTab,
  activeMode,
  onParticipating,
  onMine,
}: Props) {
  return (
    <div
      className="app-section-band__tabs player-profile__tournament-tabs"
      role="tablist"
      aria-label="Фильтр турниров профиля"
    >
      <button
        type="button"
        role="tab"
        aria-selected={activeMode === "participating"}
        className={`tournament-tabs__item ${activeMode === "participating" ? "is-active" : "is-inactive"}`}
        onClick={onParticipating}
      >
        Участие
      </button>
      {showCreatedTab ? (
        <button
          type="button"
          role="tab"
          aria-selected={activeMode === "mine"}
          className={`tournament-tabs__item ${activeMode === "mine" ? "is-active" : "is-inactive"}`}
          onClick={onMine}
        >
          Созданные
        </button>
      ) : null}
    </div>
  );
});
