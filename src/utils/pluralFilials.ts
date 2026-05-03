/** Подпись «N филиала / филиалов» для карточки списка клубов */
export function pluralFilialsLabel(n: number): string {
  const abs100 = Math.abs(n) % 100;
  const rem10 = Math.abs(n) % 10;
  if (abs100 > 10 && abs100 < 20) return `${n} филиалов`;
  if (rem10 === 1) return `${n} филиал`;
  if (rem10 >= 2 && rem10 <= 4) return `${n} филиала`;
  return `${n} филиалов`;
}
