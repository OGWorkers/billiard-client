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
