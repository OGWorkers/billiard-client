import type { BilliardType, TournamentScale } from "@/types/tournament";

export const BILLIARD_TYPE_OPTIONS: Array<{
  value: BilliardType;
  label: string;
  disabled?: boolean;
}> = [
  { value: "russian_pyramid", label: "Пирамида" },
  { value: "highball", label: "Хайбол" },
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
