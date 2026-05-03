import "@/styles/tournaments/TournamentDetailTabs.css";
import "@/styles/components/UnreadTabBadge.css";

export type Tab = "info" | "players" | "bracket" | "applications";

interface TournamentTabsProps {
  activeTab: Tab;
  setActiveTab: (tab: Tab) => void;
  playersCount: number;
  showApplicationsTab?: boolean;
  /** Непросмотренные входящие заявки (организатор); см. GET /users/me/application-unread */
  applicationsUnreadCount?: number;
}

function formatUnreadBadge(n: number): string {
  if (n <= 0) return "";
  return n > 99 ? "99+" : String(n);
}

export default function TournamentTabs({
  activeTab,
  setActiveTab,
  playersCount,
  showApplicationsTab = false,
  applicationsUnreadCount = 0,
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
            {tab === "applications" && applicationsUnreadCount > 0 ? (
              <>
                {labels[tab]}
                <span className="app-unread-tab-badge" aria-label={`Непросмотренные заявки: ${applicationsUnreadCount}`}>
                  {formatUnreadBadge(applicationsUnreadCount)}
                </span>
              </>
            ) : (
              labels[tab]
            )}
          </button>
        );
      })}
    </div>
  );
}
