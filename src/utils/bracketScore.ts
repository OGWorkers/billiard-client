import type { MatchRule } from "@/types/tournament";

/**
 * Best of N (нечётное N): победа при ceil(N/2) победах у игрока — это же максимум побед
 * у одного игрока в матче (например BO3 → не больше 2).
 */
export function bestOfMaxWinsPerPlayer(totalGames: number): number {
  if (!Number.isFinite(totalGames) || totalGames < 1) return 0;
  return Math.ceil(totalGames / 2);
}

/** Верхняя граница счёта «побед у игрока» в модалке ввода результата. */
export function matchScoreMaxPerPlayer(
  matchesRule: MatchRule | undefined,
  targetValue: number | undefined,
): number | undefined {
  if (matchesRule === "race_to" && typeof targetValue === "number" && targetValue > 0) {
    return targetValue;
  }
  if (matchesRule === "best_of" && typeof targetValue === "number" && targetValue > 0) {
    return bestOfMaxWinsPerPlayer(targetValue);
  }
  return undefined;
}
