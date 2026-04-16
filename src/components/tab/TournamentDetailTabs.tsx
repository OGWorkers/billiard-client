import "@/styles/TournamentDetailTabs.css"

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

  return (
    <div className="tournament-tabs">
      {tabs.map((tab) => (
        <button
          key={tab}
          onClick={() => setActiveTab(tab)}
          className={`tournament-tabs__item ${
            activeTab === tab
              ? "is-active"
              : "is-inactive"
          }`}
        >
          {labels[tab]}
        </button>
      ))}
    </div>
  );
}