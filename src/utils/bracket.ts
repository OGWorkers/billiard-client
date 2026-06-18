import type { Bracket } from "@/types/tournament";

export function bracketHasMatches(bracket: Bracket | null): boolean {
  if (!bracket) return false;
  const rounds = bracket.rounds ?? [];
  const winners = bracket.winnersRounds ?? [];
  return (
    rounds.some((round) => round.matches.length > 0) ||
    winners.some((round) => round.matches.length > 0)
  );
}

export function getStartTournamentBlockedReason(
  playersCount: number,
  hasSavedBracket: boolean,
): string {
  const needsPlayers = playersCount < 2;
  const needsBracket = !hasSavedBracket;

  if (needsPlayers && needsBracket) {
    return "Нужно минимум 2 участника и сохранённая сетка";
  }
  if (needsPlayers) {
    return "Нужно минимум 2 участника";
  }
  if (needsBracket) {
    return "Выберите и сохраните сетку на вкладке «Сетка»";
  }
  return "";
}
