import type { BilliardType, BracketType, MatchRule, TournamentScale } from "@/types/tournament";

export const BILLIARD_TYPE_OPTIONS: Array<{
  value: BilliardType;
  label: string;
  disabled?: boolean;
}> = [
  { value: "russian_pyramid", label: "Пирамида" },
  { value: "heyball", label: "Хейбол" },
  // { value: "american_pool", label: "Американский пул", disabled: true },
  // { value: "snooker", label: "Снукер", disabled: true },
  // { value: "carom", label: "Карамболь", disabled: true },
];

export const TOURNAMENT_SCALE_OPTIONS: Array<{
  value: TournamentScale;
  label: string;
  disabled?: boolean;
}> = [
  { value: "open", label: "Открытый" },
  { value: "city", label: "Городской", disabled: true },
  { value: "regional", label: "Областной", disabled: true },
  { value: "national", label: "Национальный", disabled: true },
];

const BILLIARD_TYPE_LABELS: Record<BilliardType, string> = Object.fromEntries(
  BILLIARD_TYPE_OPTIONS.map((option) => [option.value, option.label]),
) as Record<BilliardType, string>;

const TOURNAMENT_SCALE_LABELS: Record<TournamentScale, string> = Object.fromEntries(
  TOURNAMENT_SCALE_OPTIONS.map((option) => [option.value, option.label]),
) as Record<TournamentScale, string>;

export function getBilliardTypeLabel(value?: string | null): string {
  if (!value) return "Вид не указан";
  return BILLIARD_TYPE_LABELS[value as BilliardType] ?? value;
}

export function getTournamentScaleLabel(value?: string | null): string {
  if (!value) return "Масштаб не указан";
  return TOURNAMENT_SCALE_LABELS[value as TournamentScale] ?? value;
}

const BRACKET_TYPE_LABELS: Record<BracketType, string> = {
  single_elimination: "На вылет",
  double_elimination: "Двойное выбывание",
};

const MATCH_RULE_SHORT_LABELS: Record<MatchRule, (target: number) => string> = {
  best_of: (target) => `Серия из ${target}`,
  race_to: (target) => `До ${target} побед`,
};

export function getBracketTypeLabel(value?: string | null): string {
  if (!value) return "Формат не указан";
  return BRACKET_TYPE_LABELS[value as BracketType] ?? value;
}

export function getMatchRuleShortLabel(
  rule?: string | null,
  targetValue?: number | null,
): string {
  if (!rule || targetValue == null || targetValue <= 0) return "Правило не указано";
  const formatter = MATCH_RULE_SHORT_LABELS[rule as MatchRule];
  return formatter ? formatter(targetValue) : `${rule} ${targetValue}`;
}

export function getTournamentFormatParagraphs(bracket?: {
  type?: BracketType;
  matchesRule?: MatchRule;
  targetValue?: number;
  hasThirdPlace?: boolean;
} | null): string[] {
  if (!bracket) return [];

  const out: string[] = [];

  if (bracket.type === "single_elimination") {
    out.push("На вылет: поражение в матче означает выбывание из турнира.");
  } else if (bracket.type === "double_elimination") {
    out.push(
      "Двойное выбывание: чтобы выбыть, нужно проиграть дважды. Проигравшие в верхней сетке продолжают борьбу в нижней.",
    );
  }

  const rule = bracket.matchesRule;
  const target = bracket.targetValue ?? 0;
  if (rule === "race_to" && target > 0) {
    out.push(
      `До ${target} побед: матч идёт до ${target} побед — кто первым выигрывает ${target}, тот побеждает в матче.`,
    );
  } else if (rule === "best_of" && target > 0) {
    const need = Math.floor(target / 2) + 1;
    out.push(`Серия из ${target} партий: для победы в матче нужно выиграть ${need}.`);
  }

  if (bracket.hasThirdPlace) {
    out.push("Предусмотрен отдельный матч за 3-е место между проигравшими в полуфиналах.");
  }

  return out;
}
