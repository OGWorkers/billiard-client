import type { User } from "@/types/user";

/** Дельту показываем только если бэкенд отдал оба поля (активное окно изменений). */
export function hasRecentRatingDelta(user: User): boolean {
  if (user.recentRatingDelta == null) return false;
  const at = user.lastRatingChangeAt;
  if (at == null) return false;
  return String(at).trim().length > 0;
}

function formatDeltaChangedAt(iso: string): string {
  try {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return iso;
    return d.toLocaleString("ru-RU", {
      day: "numeric",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return iso;
  }
}

type RatingDeltaBadgeProps = {
  user: User;
};

/**
 * Блок изменения рейтинга для таблицы топа: стрелка и число (+15 / −3 / 0 без стрелки).
 */
export function RatingDeltaBadge({ user }: RatingDeltaBadgeProps) {
  if (!hasRecentRatingDelta(user)) {
    return (
      <span className="player-table__delta player-table__delta--empty" aria-hidden>
        •
      </span>
    );
  }

  const d = user.recentRatingDelta ?? 0;
  const title =
    user.lastRatingChangeAt != null
      ? `Изменение рейтинга · ${formatDeltaChangedAt(user.lastRatingChangeAt)}`
      : undefined;

  if (d > 0) {
    return (
      <span
        className="player-table__delta player-table__delta--up"
        title={title}
      >
        <span className="player-table__delta-arrow" aria-hidden>
          ↑
        </span>
        <span className="player-table__delta-value">+{d}</span>
      </span>
    );
  }

  if (d < 0) {
    return (
      <span
        className="player-table__delta player-table__delta--down"
        title={title}
      >
        <span className="player-table__delta-arrow" aria-hidden>
          ↓
        </span>
        <span className="player-table__delta-value">{d}</span>
      </span>
    );
  }

  return (
    <span
      className="player-table__delta player-table__delta--zero"
      title={title}
    >
      <span className="player-table__delta-value">0</span>
    </span>
  );
}
