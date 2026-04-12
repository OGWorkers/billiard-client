import type { TournamentFilterState } from "@/types/tournamentFilters";
import type { TournamentListItem } from "@/types/tournament";

function startDateInRange(iso: string, dateFrom: string, dateTo: string): boolean {
  let from = dateFrom;
  let to = dateTo;
  if (from && to && from > to) {
    [from, to] = [to, from];
  }

  const start = new Date(iso).getTime();
  if (from) {
    const fromMs = new Date(`${from}T00:00:00`).getTime();
    if (start < fromMs) return false;
  }
  if (to) {
    const toMs = new Date(`${to}T23:59:59.999`).getTime();
    if (start > toMs) return false;
  }
  return true;
}

export function filterTournaments(
  items: TournamentListItem[],
  f: TournamentFilterState,
): TournamentListItem[] {
  const titleQ = f.titleQuery.trim().toLowerCase();
  const orgQ = f.organizerQuery.trim().toLowerCase();

  return items.filter((t) => {
    if (f.status !== "all" && t.status !== f.status) return false;
    if (titleQ && !t.title.toLowerCase().includes(titleQ)) return false;
    if (orgQ && !t.club.name.toLowerCase().includes(orgQ)) return false;
    if (!startDateInRange(t.startDate, f.dateFrom, f.dateTo)) return false;
    return true;
  });
}
