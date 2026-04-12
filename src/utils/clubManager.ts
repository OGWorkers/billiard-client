import type { Club } from "@/types/club";

/** Текущий пользователь входит в список руководителей клуба (по id). */
export function isUserClubManager(
  club: Club | null | undefined,
  userId: number | undefined | null,
): boolean {
  if (club == null || userId == null) return false;
  return club.managers.some((m) => m.id === userId);
}
