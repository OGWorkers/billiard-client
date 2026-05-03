export type LabeledOption = { value: string; label: string };

export function labeledOptionKey(item: LabeledOption): string {
  return item.value;
}

export function labeledOptionLabel(item: LabeledOption): string {
  return item.label;
}
