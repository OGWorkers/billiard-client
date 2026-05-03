import type { Club } from "@/types/club";
import type { TournamentBranch } from "@/types/tournament";

type BranchLike = TournamentBranch | null | undefined;

function venueLineFromBranch(b: BranchLike): string | null {
  if (!b) return null;
  const parts = [b.city?.trim(), b.address?.trim()].filter(Boolean);
  return parts.length > 0 ? parts.join(", ") : null;
}

function venueLineFromClub(club: Club): string {
  const parts = [club.city?.trim(), club.address?.trim()].filter(Boolean);
  return parts.length > 0 ? parts.join(", ") : "—";
}

/** Строка «где играем»: приоритет филиала, иначе поля клуба */
export function getTournamentVenueLocation(
  item: { branch?: BranchLike; club: Club },
): string {
  return venueLineFromBranch(item.branch) ?? venueLineFromClub(item.club);
}

/** Телефон для звонка: филиал или клуб */
export function getTournamentVenuePhone(
  item: { branch?: BranchLike; club: Club },
): string | null {
  const fromBranch = item.branch?.contactPhone?.trim();
  if (fromBranch) return fromBranch;
  const fromClub = item.club.contactPhone?.trim();
  return fromClub || null;
}
