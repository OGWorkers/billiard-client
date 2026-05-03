/** Подписи к датам в карточках заявок (профиль, приглашения, админка). */
export const APPLICATION_DATE_LABEL = {
  submitted: "Подача заявки",
  decision: "Решение",
  sent: "Отправлено",
  validUntil: "Действительно до",
} as const;

/** Дата/время для карточек заявок в профиле (единый формат для всех заявок). */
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

export function formatApplicationProfileDateOrDash(iso: string): string {
  return formatApplicationProfileDate(iso) ?? "—";
}

export const formatDateTime = (iso: string): string => {
    if (!iso || iso.startsWith("0001-01-01")) return "Дата начала не установлена";
  
    return new Intl.DateTimeFormat("ru-RU", {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(new Date(iso));
  };