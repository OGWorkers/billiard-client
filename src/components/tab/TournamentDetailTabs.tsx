import "@/styles/tournaments/TournamentDetailTabs.css";

export type Tab = "info" | "players" | "bracket" | "applications";

interface TournamentTabsProps {
  activeTab: Tab;
  setActiveTab: (tab: Tab) => void;
  playersCount: number;
  showApplicationsTab?: boolean;
}

export default function TournamentTabs({
  activeTab,
  setActiveTab,
  playersCount,
  showApplicationsTab = false,
}: TournamentTabsProps) {
  const tabs: Tab[] = showApplicationsTab
    ? ["info", "players", "bracket", "applications"]
    : ["info", "players", "bracket"];

  const labels: Record<Tab, string> = {
    info: "Информация",
    players: `Участники (${playersCount})`,
    bracket: "Сетка",
    applications: "Заявки",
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
