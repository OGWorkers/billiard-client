import type { SelectOption } from "@/components/form/SelectDropdown";

/** Селект «состав кия» (фильтр + форма; value — для API/query). */
export const ANNOUNCEMENT_CUE_COMPOSITION_OPTIONS: SelectOption[] = [
  { value: "", label: "Состав" },
  { value: "maple", label: "Клён" },
  { value: "ash", label: "Ясень" },
  { value: "cocobolo", label: "Кокоболо" },
  { value: "ebony", label: "Эбен" },
  { value: "composite", label: "Композит" },
];

/** Уровень учеников (coach, `studentSkillLevel`). */
export const ANNOUNCEMENT_STUDENT_SKILL_OPTIONS: SelectOption[] = [
  { value: "", label: "Уровень учеников" },
  { value: "beginner", label: "Начинающие" },
  { value: "intermediate", label: "Средний уровень" },
  { value: "advanced", label: "Продвинутые" },
  { value: "professional", label: "Профессионалы" },
];

/** Тип работ мастера (в форме хранится в `qualification`, value = repair | …). */
export const ANNOUNCEMENT_MASTER_WORK_TYPE_OPTIONS: SelectOption[] = [
  { value: "", label: "Тип работ" },
  { value: "repair", label: "Ремонт" },
  { value: "maintenance", label: "Обслуживание" },
  { value: "installation", label: "Установка" },
  { value: "consultation", label: "Консультация" },
];
