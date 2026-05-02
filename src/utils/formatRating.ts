/**
 * Глобальный рейтинг с бэка по умолчанию — 0 до первых турниров (не ошибка и не «пустые данные»).
 * Для отображения нулевые очки показываем как «—».
 */
export function formatRatingPoints(value: number | undefined | null): string {
  if (value == null || Number.isNaN(Number(value))) return "—";
  const n = Number(value);
  if (n === 0) return "—";
  return String(n);
}
