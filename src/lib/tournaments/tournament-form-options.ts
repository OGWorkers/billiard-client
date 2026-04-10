import type { TournamentBracketType } from "@/types/tournaments";

export const BRACKET_TYPE_LABELS: Record<TournamentBracketType, string> = {
  single_elimination: "Single elimination (на выбывание)",
  double_elimination: "Double elimination (двойное выбывание)",
};

export const TOURNAMENT_BRACKET_TYPE_OPTIONS: ReadonlyArray<{
  value: TournamentBracketType;
  label: string;
}> = [
  { value: "single_elimination", label: BRACKET_TYPE_LABELS.single_elimination },
  {
    value: "double_elimination",
    label: BRACKET_TYPE_LABELS.double_elimination,
  },
];

export const TOURNAMENT_FORMAT_OPTIONS = [
  "Индивидуальный",
  "Командный",
  "Парный",
] as const;

export const TOURNAMENT_CATEGORY_OPTIONS = [
  "Региональный",
  "Национальный",
  "Особый",
  "Коммерческий",
  "Международный",
] as const;

export const BILLIARD_TYPE_OPTIONS = [
  "Снукер",
  "Пул",
  "Пирамида",
  "Китайский бильярд",
] as const;

export type BilliardTypeOption = (typeof BILLIARD_TYPE_OPTIONS)[number];

export const DISCIPLINES_BY_BILLIARD_TYPE: Record<
  BilliardTypeOption,
  readonly string[]
> = {
  Снукер: [
    "Классический снукер",
    "Снукер (6 красных)",
    "Парный снукер",
  ],
  Пул: [
    "8-ball",
    "9-ball",
    "10-ball",
    "Прямой пул",
    "Одна луза",
    "Банковский пул",
  ],
  Пирамида: [
    "Свободная пирамида",
    "Динамическая пирамида",
    "Комбинированная пирамида",
    "Классическая пирамида",
  ],
  "Китайский бильярд": [
    "Китайский пул 8-ball",
    "Китайский пул 9-ball",
  ],
};
