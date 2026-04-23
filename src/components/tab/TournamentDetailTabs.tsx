import "@/styles/tournaments/TournamentDetailTabs.css";

export type Tab = "info" | "players" | "bracket";

interface TournamentTabsProps {
  activeTab: Tab;
  setActiveTab: (tab: Tab) => void;
  playersCount: number;
}

export default function TournamentTabs({
  activeTab,
  setActiveTab,
  playersCount,
}: TournamentTabsProps) {
  const tabs: Tab[] = ["info", "players", "bracket"];

  const labels: Record<Tab, string> = {
    info: "Информация",
    players: `Участники (${playersCount})`,
    bracket: "Сетка",
  };

  const isPlayersDisabled = playersCount === 0;

  return (
    <div className="tournament-tabs">
      {tabs.map((tab) => {
        const disabled = tab === "players" && isPlayersDisabled;

        return (
          <button
            key={tab}
            disabled={disabled}
            onClick={() => {
              if (disabled) return;
              setActiveTab(tab);
            }}
            className={`tournament-tabs__item ${
              activeTab === tab ? "is-active" : "is-inactive"
            } ${disabled ? "is-disabled" : ""}`}
          >
            {labels[tab]}
          </button>
        );
      })}
    </div>
  );
}
