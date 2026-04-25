import "@/styles/admin/StatisticCard.css";

export type StatisticCardItem = {
  label: string;
  value: string | number;
  accent?: "success" | "warning" | "danger" | "muted" | "finished" | "upcoming" | "ongoing";
};

type StatisticCardProps = {
  title: string;
  total: string | number;
  items?: StatisticCardItem[];
  icon?: React.ReactNode;
};

export default function StatisticCard({ title, total, items, icon }: StatisticCardProps) {
  return (
    <div className="stat-card">
      <div className="stat-card__header">
        {icon && <span className="stat-card__icon">{icon}</span>}
        <span className="stat-card__title">{title}</span>
      </div>

      <div className="stat-card__total">{total}</div>

      {items && items.length > 0 && (
        <ul className="stat-card__breakdown">
          {items.map((item, idx) => (
            <li
              key={idx}
              className={`stat-card__breakdown-item${item.accent ? ` stat-card__breakdown-item--${item.accent}` : ""}`}
            >
              <span className="stat-card__breakdown-label">{item.label}</span>
              <span className="stat-card__breakdown-value">{item.value}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
