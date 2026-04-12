export const formatDateTime = (iso: string): string => {
    if (!iso || iso.startsWith("0001-01-01")) return "Дата начала не установлена";
  
    return new Intl.DateTimeFormat("ru-RU", {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(new Date(iso));
  };