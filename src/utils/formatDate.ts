/** Дата/время для карточек заявок в профиле (как у юр. уведомлений). */
export function formatApplicationProfileDate(iso: string): string | null {
  const raw = iso?.trim();
  if (!raw) return null;
  const d = new Date(raw);
  if (Number.isNaN(d.getTime())) return null;
  return d.toLocaleString("ru-RU", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export const formatDateTime = (iso: string): string => {
    if (!iso || iso.startsWith("0001-01-01")) return "Дата начала не установлена";
  
    return new Intl.DateTimeFormat("ru-RU", {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(new Date(iso));
  };