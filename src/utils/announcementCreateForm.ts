import type { SelectOption } from "@/components/form/SelectDropdown";
import { ANNOUNCEMENT_CUE_COMPOSITION_OPTIONS } from "@/constants/announcementCharacteristics";
import type { CreateAnnouncementRequest } from "@/types/announcement";
import { isValidContactPhone } from "@/utils/contactPhone";
import { optionalWhatsAppForApi } from "@/utils/announcementWhatsApp";

export const CURRENCY_OPTIONS: SelectOption[] = [
  { value: "KZT", label: "Тенге (KZT)" },
  { value: "USD", label: "Доллар США (USD)", disabled: true },
  { value: "RUB", label: "Российский рубль (RUB)", disabled: true },
];

export const BALL_NUMBERING_OPTIONS: SelectOption[] = [
  { value: "true", label: "Есть" },
  { value: "false", label: "Нет" },
];

export type AnnouncementCreateCategory = "equipment" | "coach" | "master" | "";
export type AnnouncementCreatePriceType = "fixed" | "negotiable" | "hourly" | "";
export type AnnouncementCreateCondition = "new" | "used";
export type AnnouncementCreateCurrency = "KZT" | "USD" | "RUB";
export type AnnouncementCreateEquipmentType =
  | "ball"
  | "table"
  | "furniture"
  | "cue"
  | "accessory"
  | "chalk"
  | "cases"
  | "gloves"
  | "";

export type AnnouncementDictionaries = {
  cityOptions: SelectOption[];
  categoryOptions: SelectOption[];
  priceTypeOptions: SelectOption[];
  conditionOptions: SelectOption[];
  equipmentOptions: SelectOption[];
  ballDiameterOptions: SelectOption[];
  ballMaterialOptions: SelectOption[];
  tableSizeOptions: SelectOption[];
  tableMaterialOptions: SelectOption[];
  tableSlabOptions: SelectOption[];
  furnitureOptions: SelectOption[];
  cueMaterialOptions: SelectOption[];
  cueCompositionOptions: SelectOption[];
};

export const PHOTO_LIMIT = 5;
export const DESCRIPTION_MAX_LENGTH = 5000;
export const DEFAULT_CURRENCY = "KZT" as const;

export const MASTER_WORK_TYPES = new Set(["repair", "maintenance", "installation", "consultation"]);

export const EMPTY_DICTIONARIES: AnnouncementDictionaries = {
  cityOptions: [],
  categoryOptions: [
    { value: "", label: "Выберите категорию" },
    { value: "equipment", label: "Оборудование" },
    { value: "coach", label: "Тренер" },
    { value: "master", label: "Мастер" },
  ],
  priceTypeOptions: [
    { value: "fixed", label: "Фиксированная" },
    { value: "negotiable", label: "Договорная" },
    { value: "hourly", label: "Почасовая" },
  ],
  conditionOptions: [
    { value: "new", label: "Новое" },
    { value: "used", label: "Б/У" },
  ],
  equipmentOptions: [
    { value: "", label: "Выберите подкатегорию" },
    { value: "ball", label: "Шары" },
    { value: "table", label: "Столы" },
    { value: "furniture", label: "Мебель" },
    { value: "cue", label: "Кии" },
    { value: "accessory", label: "Аксессуары" },
  ],
  ballDiameterOptions: [
    { value: "", label: "Диаметр" },
    { value: "50mm", label: "50 мм" },
    { value: "57mm", label: "57 мм" },
    { value: "61mm", label: "61 мм" },
  ],
  ballMaterialOptions: [
    { value: "", label: "Материал" },
    { value: "phenolic", label: "Фенол" },
    { value: "resin", label: "Смола" },
  ],
  tableSizeOptions: [
    { value: "", label: "Размер" },
    { value: "7ft", label: "7 футов" },
    { value: "8ft", label: "8 футов" },
    { value: "9ft", label: "9 футов" },
  ],
  tableMaterialOptions: [
    { value: "", label: "Материал" },
    { value: "slate", label: "Сланец" },
    { value: "wood", label: "Дерево" },
  ],
  tableSlabOptions: [
    { value: "", label: "Толщина плиты" },
    { value: "19mm", label: "19 мм" },
    { value: "25mm", label: "25 мм" },
    { value: "30mm", label: "30 мм" },
  ],
  furnitureOptions: [
    { value: "", label: "Тип мебели" },
    { value: "chair", label: "Стулья" },
    { value: "rack", label: "Стойки" },
    { value: "light", label: "Светильники" },
  ],
  cueMaterialOptions: [
    { value: "", label: "Материал" },
    { value: "wood", label: "Дерево" },
    { value: "carbon", label: "Карбон" },
  ],
  cueCompositionOptions: ANNOUNCEMENT_CUE_COMPOSITION_OPTIONS,
};

export async function loadAnnouncementDictionaries(): Promise<AnnouncementDictionaries> {
  const response = await fetch("/api/announcements/dictionaries", { method: "GET", cache: "no-store" });
  if (!response.ok) throw new Error("dictionaries_load_failed");
  return (await response.json()) as AnnouncementDictionaries;
}

export function getBackendCategory(category: AnnouncementCreateCategory): "equipment" | "coach" | "master" | null {
  if (category === "equipment") return "equipment";
  if (category === "coach") return "coach";
  if (category === "master") return "master";
  return null;
}

export function getBackendSubcategory(
  category: AnnouncementCreateCategory,
  equipmentType: AnnouncementCreateEquipmentType,
): string | null {
  if (category !== "equipment") return null;
  switch (equipmentType) {
    case "ball":
      return "balls";
    case "table":
      return "tables";
    case "cue":
      return "cues";
    case "furniture":
      return "furniture";
    case "accessory":
      return "accessories";
    case "chalk":
      return "chalk";
    case "cases":
      return "cases";
    case "gloves":
      return "gloves";
    default:
      return null;
  }
}

export function getBackendPriceType(
  priceType: AnnouncementCreatePriceType,
): "fixed" | "negotiable" | "hourly" | null {
  if (priceType === "fixed" || priceType === "negotiable" || priceType === "hourly") {
    return priceType;
  }
  return null;
}

export function nonEmpty(value: string): string | undefined {
  const normalized = value.trim();
  return normalized.length > 0 ? normalized : undefined;
}

export function formatPhoneNumber(value: string): string {
  const digits = value.replace(/\D/g, "");
  if (!digits) return "";

  let normalized = digits;
  if (normalized[0] === "8") {
    normalized = `7${normalized.slice(1)}`;
  } else if (normalized[0] !== "7") {
    normalized = `7${normalized}`;
  }

  const phoneDigits = normalized.slice(1, 11);
  const part1 = phoneDigits.slice(0, 3);
  const part2 = phoneDigits.slice(3, 6);
  const part3 = phoneDigits.slice(6, 8);
  const part4 = phoneDigits.slice(8, 10);

  let result = "+7";

  if (part1) {
    result += ` ${part1}`;
  }
  if (part2) {
    result += ` ${part2}`;
  }
  if (part3) {
    result += `-${part3}`;
  }
  if (part4) {
    result += `-${part4}`;
  }

  return result;
}

export type AnnouncementCreateFormSnapshot = {
  title: string;
  description: string;
  category: AnnouncementCreateCategory;
  condition: AnnouncementCreateCondition;
  currency: AnnouncementCreateCurrency;
  priceType: AnnouncementCreatePriceType;
  price: string;
  priceHourly: string;
  countryCode: string;
  /** Подпись страны из комбобокса (как в форме). */
  country: string;
  city: string;
  phoneCall: string;
  phoneWhatsApp: string;
  isPhoneSynced: boolean;
  experience: string;
  studentSkillLevel: string;
  qualification: string;
  equipmentType: AnnouncementCreateEquipmentType;
  ballDiameter: string;
  ballMaterial: string;
  ballNumbering: string;
  cueBallColor: string;
  tableSize: string;
  tableMaterial: string;
  tableSlabThickness: string;
  tableFurnitureType: string;
  tableManufacturer: string;
  furnitureKind: string;
  cueCut: string;
  cueMaterial: string;
  cueComposition: string;
  cueManufacturer: string;
  accessoryType: string;
};

export type AnnouncementCreateValidationFlags = {
  isTitleValid: boolean;
  isDescriptionValid: boolean;
  isCategoryValid: boolean;
  isCurrencyValid: boolean;
  isPriceTypeValid: boolean;
  isCountryValid: boolean;
  isCityValid: boolean;
  isPhoneCallValid: boolean;
  isPhoneWhatsAppValid: boolean;
  isPriceValid: boolean;
  isEquipmentTypeValid: boolean;
  isBackendSubcategoryValid: boolean;
  isConditionValid: boolean;
  isMasterWorkTypeValid: boolean;
  isBackendPriceTypeValid: boolean;
};

export function computeAnnouncementCreateValidation(
  v: AnnouncementCreateFormSnapshot,
): AnnouncementCreateValidationFlags {
  const isEquipment = v.category === "equipment";
  const isMaster = v.category === "master";
  const backendPriceType = getBackendPriceType(v.priceType);
  const backendSubcategory = getBackendSubcategory(v.category, v.equipmentType);

  const isTitleValid = v.title.trim().length >= 3;
  const isDescriptionValid =
    v.description.trim().length >= 10 && v.description.trim().length <= DESCRIPTION_MAX_LENGTH;
  const isCategoryValid = v.category.trim().length > 0;
  const isCurrencyValid = v.priceType === "negotiable" || v.currency.trim().length > 0;
  const isPriceTypeValid = v.priceType.trim().length > 0;
  const isCountryValid = v.country.trim().length > 0;
  const isCityValid = v.city.trim().length > 0;
  const isPhoneCallValid = isValidContactPhone(v.phoneCall);
  const isPhoneWhatsAppValid = v.isPhoneSynced
    ? isPhoneCallValid
    : isValidContactPhone(v.phoneWhatsApp);

  const isBackendPriceTypeValid = backendPriceType !== null;
  const isBackendSubcategoryValid =
    v.category === "" || v.category === "coach" || v.category === "master"
      ? true
      : backendSubcategory !== null;

  const isPriceValid =
    v.priceType === "negotiable" ||
    (v.priceType === "fixed"
      ? Number(v.price) > 0 && Number.isFinite(Number(v.price))
      : v.priceType === "hourly"
        ? Number(v.priceHourly) > 0 && Number.isFinite(Number(v.priceHourly))
        : false);

  const isEquipmentTypeValid = !isEquipment || v.equipmentType.trim().length > 0;
  const isConditionValid = !isEquipment || v.condition.trim().length > 0;
  const isMasterWorkTypeValid =
    !isMaster || (v.qualification.trim().length > 0 && MASTER_WORK_TYPES.has(v.qualification));

  return {
    isTitleValid,
    isDescriptionValid,
    isCategoryValid,
    isCurrencyValid,
    isPriceTypeValid,
    isCountryValid,
    isCityValid,
    isPhoneCallValid,
    isPhoneWhatsAppValid,
    isPriceValid,
    isEquipmentTypeValid,
    isBackendSubcategoryValid,
    isConditionValid,
    isMasterWorkTypeValid,
    isBackendPriceTypeValid,
  };
}

export function getAnnouncementCreateValidationMessage(
  v: AnnouncementCreateFormSnapshot,
  flags: AnnouncementCreateValidationFlags,
): string {
  if (!flags.isTitleValid) return "Заголовок — не менее 3 символов.";
  if (!flags.isDescriptionValid) return "Описание — от 10 до 5000 символов.";
  if (!flags.isCategoryValid) return "Выберите категорию объявления.";
  if (!flags.isCurrencyValid) return "Выберите валюту.";
  if (!flags.isPriceTypeValid) return "Выберите тип цены.";
  if (!flags.isCountryValid) return "Выберите страну.";
  if (!flags.isCityValid) return "Выберите город.";
  if (!flags.isPhoneCallValid) return "Укажите корректный номер телефона (формат: +7 XXX XXX XX XX).";
  if (!flags.isPhoneWhatsAppValid) {
    return v.isPhoneSynced
      ? "Укажите корректный номер телефона — для WhatsApp используется тот же номер."
      : "Укажите корректный номер WhatsApp или отметьте, что он совпадает с номером телефона.";
  }
  if (!flags.isPriceValid) {
    if (v.priceType === "fixed") return "Введите корректную фиксированную цену.";
    if (v.priceType === "hourly") return "Введите корректную почасовую цену.";
    return "Проверьте цену.";
  }
  if (!flags.isEquipmentTypeValid) return "Выберите подкатегорию оборудования.";
  if (!flags.isBackendSubcategoryValid) return "Выбранная подкатегория пока не поддерживается текущим API.";
  if (!flags.isConditionValid) return "Выберите состояние товара.";
  if (!flags.isMasterWorkTypeValid) return "Выберите тип работ.";
  return "Проверьте заполнение формы.";
}

export function isAnnouncementCreateFormComplete(
  flags: AnnouncementCreateValidationFlags,
): boolean {
  return (
    flags.isTitleValid &&
    flags.isDescriptionValid &&
    flags.isCategoryValid &&
    flags.isCurrencyValid &&
    flags.isPriceTypeValid &&
    flags.isBackendPriceTypeValid &&
    flags.isCountryValid &&
    flags.isCityValid &&
    flags.isPhoneCallValid &&
    flags.isPhoneWhatsAppValid &&
    flags.isPriceValid &&
    flags.isEquipmentTypeValid &&
    flags.isBackendSubcategoryValid &&
    flags.isConditionValid &&
    flags.isMasterWorkTypeValid
  );
}

export function buildCreateAnnouncementRequest(
  v: AnnouncementCreateFormSnapshot,
  imageUrls: string[],
): CreateAnnouncementRequest | { error: string } {
  const backendCategory = getBackendCategory(v.category);
  const backendPriceType = getBackendPriceType(v.priceType);
  const backendSubcategory = getBackendSubcategory(v.category, v.equipmentType);
  const isEquipment = v.category === "equipment";
  const isCoach = v.category === "coach";
  const isMaster = v.category === "master";

  if (!backendCategory || !backendPriceType) {
    return { error: "Не удалось подготовить объявление для отправки. Проверьте выбранные значения." };
  }

  if (isEquipment && !backendSubcategory) {
    return { error: "Для оборудования выберите подкатегорию." };
  }

  const characteristics: CreateAnnouncementRequest["characteristics"] = {
    ...(isCoach || isMaster ? { experience: nonEmpty(v.experience) } : {}),
    ...(isCoach || isMaster ? { qualification: nonEmpty(v.qualification) } : {}),
    ...(isCoach ? { studentSkillLevel: nonEmpty(v.studentSkillLevel) } : {}),
    ...(isEquipment && v.equipmentType === "ball"
      ? {
          ballDiameter: nonEmpty(v.ballDiameter),
          ballMaterial: nonEmpty(v.ballMaterial),
          ballNumbering: nonEmpty(v.ballNumbering),
          cueBallColor: nonEmpty(v.cueBallColor),
        }
      : {}),
    ...(isEquipment && v.equipmentType === "table"
      ? {
          tableManufacturer: nonEmpty(v.tableManufacturer),
          tableSize: nonEmpty(v.tableSize),
          tableMaterial: nonEmpty(v.tableMaterial),
          tableSlabThickness: nonEmpty(v.tableSlabThickness),
          tableFurnitureType: nonEmpty(v.tableFurnitureType),
        }
      : {}),
    ...(isEquipment && v.equipmentType === "furniture" ? { furnitureKind: nonEmpty(v.furnitureKind) } : {}),
    ...(isEquipment && v.equipmentType === "cue"
      ? {
          cueCut: nonEmpty(v.cueCut),
          cueMaterial: nonEmpty(v.cueMaterial),
          cueComposition: nonEmpty(v.cueComposition),
          cueManufacturer: nonEmpty(v.cueManufacturer),
        }
      : {}),
    ...(isEquipment && v.equipmentType === "accessory" ? { accessoryType: nonEmpty(v.accessoryType) } : {}),
  };

  const hasCharacteristics = Object.values(characteristics).some(
    (value) => typeof value === "string" && value.length > 0,
  );

  const rootMaterial =
    isEquipment && v.equipmentType === "ball"
      ? nonEmpty(v.ballMaterial)
      : isEquipment && v.equipmentType === "table"
        ? nonEmpty(v.tableMaterial)
        : isEquipment && v.equipmentType === "cue"
          ? nonEmpty(v.cueMaterial)
          : undefined;

  return {
    title: v.title.trim(),
    description: v.description.trim(),
    category: backendCategory,
    ...(isEquipment && backendSubcategory ? { subcategory: backendSubcategory } : {}),
    ...(isEquipment ? { condition: v.condition } : {}),
    priceType: backendPriceType,
    currency: backendPriceType === "negotiable" ? DEFAULT_CURRENCY : v.currency,
    price:
      backendPriceType === "fixed"
        ? Number(v.price || 0)
        : backendPriceType === "hourly"
          ? Number(v.priceHourly || 0)
          : 0,
    countryCode: v.countryCode,
    city: v.city,
    phone: v.phoneCall,
    whatsAppPhone: optionalWhatsAppForApi(v.phoneCall, v.phoneWhatsApp),
    images: imageUrls,
    ...(rootMaterial ? { material: rootMaterial } : {}),
    characteristics: hasCharacteristics ? characteristics : undefined,
  };
}
