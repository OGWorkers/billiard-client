import type { ClubBranch } from "@/types/club";

/** Подпись филиала в селекте: город, адрес, опционально телефон и отметка основного. */
export function formatBranchSelectLabel(b: ClubBranch): string {
  const line = [b.city, b.address].filter(Boolean).join(", ");
  const phone = b.contactPhone?.trim();
  const primary = b.isPrimary ? " · основной филиал" : "";
  if (phone) return `${line}${primary} · ${phone}`;
  return `${line}${primary}`;
}
