import type { Announcement } from "@/types/announcement";
import type { UpdateAnnouncementRequest } from "@/types/announcement";
import {
  type AnnouncementCreateFormSnapshot,
  type AnnouncementCreateEquipmentType,
  type AnnouncementCreateValidationFlags,
  DEFAULT_CURRENCY,
  DESCRIPTION_MAX_LENGTH,
  getBackendCategory,
  getBackendPriceType,
  getBackendSubcategory,
  MASTER_WORK_TYPES,
  formatPhoneNumber,
  nonEmpty,
} from "@/utils/announcementCreateForm";
import { isValidContactPhone } from "@/utils/contactPhone";
import { optionalWhatsAppForApi } from "@/utils/announcementWhatsApp";
import { toApiAssetUrl } from "@/lib/apiAsset";

const EQUIPMENT_API_SUBCATEGORIES = new Set([
  "balls",
  "tables",
  "cues",
  "chalk",
  "cases",
  "gloves",
  "accessories",
  "furniture",
]);

const API_SUBCATEGORY_TO_EQUIPMENT = {
  balls: "ball",
  tables: "table",
  cues: "cue",
  chalk: "chalk",
  cases: "cases",
  gloves: "gloves",
  accessories: "accessory",
  furniture: "furniture",
} as const;

export type AnnouncementUpdateNumericCategory = "equipment" | "coach" | "master" | "";

export function computeAnnouncementUpdateValidation(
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
  const isPhoneWhatsAppValid = isValidContactPhone(v.phoneWhatsApp);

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

export function getAnnouncementUpdateValidationMessage(
  v: AnnouncementCreateFormSnapshot,
  flags: AnnouncementCreateValidationFlags,
): string {
  if (!flags.isTitleValid) return "Заголовок — не менее 3 символов.";
  if (!flags.isDescriptionValid) return "Описание — от 10 до 5000 символов.";
  if (!flags.isCategoryValid) return "Выберите категорию объявления.";
  if (!flags.isPriceTypeValid) return "Выберите тип цены.";
  if (!flags.isCityValid) return "Выберите город.";
  if (!flags.isPhoneCallValid) return "Укажите корректный номер телефона (формат: +7 XXX XXX XX XX).";
  if (!flags.isPhoneWhatsAppValid) return "Укажите корректный номер WhatsApp (формат: +7 XXX XXX XX XX).";
  if (!flags.isPriceValid) {
    if (v.priceType === "fixed") return "Введите корректную фиксированную цену.";
    if (v.priceType === "hourly") return "Введите корректную почасовую цену.";
    return "Проверьте цену.";
  }
  if (!flags.isCurrencyValid) return "Выберите валюту.";
  if (!flags.isEquipmentTypeValid) return "Выберите подкатегорию оборудования.";
  if (!flags.isBackendSubcategoryValid) return "Выбранная подкатегория пока не поддерживается текущим API.";
  if (!flags.isConditionValid) return "Выберите состояние товара.";
  if (!flags.isMasterWorkTypeValid) return "Выберите тип работ.";
  return "Проверьте заполнение формы.";
}

export function isAnnouncementUpdateFormComplete(flags: AnnouncementCreateValidationFlags): boolean {
  return (
    flags.isTitleValid &&
    flags.isDescriptionValid &&
    flags.isCategoryValid &&
    flags.isCurrencyValid &&
    flags.isPriceTypeValid &&
    flags.isBackendPriceTypeValid &&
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

export function buildUpdateAnnouncementRequest(
  v: AnnouncementCreateFormSnapshot,
  imageUrls: string[],
): UpdateAnnouncementRequest | { error: string } {
  const backendCategory = getBackendCategory(v.category);
  const backendPriceType = getBackendPriceType(v.priceType);
  const backendSubcategory = getBackendSubcategory(v.category, v.equipmentType);
  const isEquipment = v.category === "equipment";
  const isCoach = v.category === "coach";
  const isMaster = v.category === "master";

  if (!backendCategory || !backendPriceType) {
    return { error: "Не удалось подготовить данные для отправки." };
  }

  if (isEquipment && !backendSubcategory) {
    return { error: "Для оборудования выберите подкатегорию." };
  }

  const characteristics: UpdateAnnouncementRequest["characteristics"] = {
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

  const countryCodeTrimmed = v.countryCode.trim();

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
    ...(countryCodeTrimmed ? { countryCode: countryCodeTrimmed } : { countryCode: undefined }),
    city: v.city,
    phone: v.phoneCall,
    whatsAppPhone: optionalWhatsAppForApi(v.phoneCall, v.phoneWhatsApp),
    images: imageUrls,
    ...(rootMaterial ? { material: rootMaterial } : {}),
    characteristics: hasCharacteristics ? characteristics : undefined,
  };
}

export type AnnouncementEditorBootstrap = {
  editorNumericId: number | null;
  snapshot: AnnouncementCreateFormSnapshot;
  uploadedPhotos: string[];
};

export function bootstrapAnnouncementEditorFromApi(data: Announcement): AnnouncementEditorBootstrap {
  const characteristics = data.characteristics ?? {};

  const rawCat = data.category as unknown;
  const categoryCategory: string =
    typeof rawCat === "string"
      ? rawCat
      : rawCat && typeof rawCat === "object" && "category" in (rawCat as object)
        ? String((rawCat as { category: unknown }).category ?? "")
        : "";

  let resolvedSubcategory = String(data.subcategory ?? "").trim();
  if (
    !resolvedSubcategory &&
    rawCat &&
    typeof rawCat === "object" &&
    "subcategory" in (rawCat as object)
  ) {
    resolvedSubcategory = String((rawCat as { subcategory?: unknown }).subcategory ?? "").trim();
  }

  let categorySlug: AnnouncementUpdateNumericCategory = "master";
  if (categoryCategory === "equipment" || EQUIPMENT_API_SUBCATEGORIES.has(resolvedSubcategory)) {
    categorySlug = "equipment";
  } else if (categoryCategory === "coach" || resolvedSubcategory === "coach") {
    categorySlug = "coach";
  } else if (categoryCategory === "master" || resolvedSubcategory === "master") {
    categorySlug = "master";
  }

  const equipmentTypeSlug: AnnouncementCreateEquipmentType =
    categorySlug === "equipment"
      ? (API_SUBCATEGORY_TO_EQUIPMENT as Record<string, AnnouncementCreateEquipmentType>)[resolvedSubcategory] ?? ""
      : "";

  const normalizedPriceType = (
    (String(data.priceType) === "range" ? "negotiable" : data.priceType) ?? "fixed"
  ) as AnnouncementCreateFormSnapshot["priceType"];

  const apiCurrency = String(data.currency ?? DEFAULT_CURRENCY).toUpperCase();
  const currency =
    apiCurrency === "KZT" || apiCurrency === "USD" || apiCurrency === "RUB"
      ? (apiCurrency as AnnouncementCreateFormSnapshot["currency"])
      : DEFAULT_CURRENCY;

  const phoneRaw = String(data.phone ?? "");
  const whatsRaw = String(data.whatsAppPhone ?? data.phone ?? "");
  const phoneCall = formatPhoneNumber(phoneRaw);
  const phoneWhatsApp = formatPhoneNumber(whatsRaw);
  const isPhoneSynced =
    phoneCall.length > 0 && phoneWhatsApp.length > 0 && phoneCall === phoneWhatsApp;

  let price = "";
  let priceHourly = "";
  if (normalizedPriceType === "hourly") {
    priceHourly = String(data.price ?? "");
  } else {
    price = String(data.price ?? "");
  }

  const countryCode = String(data.countryCode ?? "");
  const city = String(data.city ?? "");

  const uploadedPhotos =
    Array.isArray(data.images) && data.images.length > 0
      ? data.images.map((url) => toApiAssetUrl(url) ?? url).filter(Boolean)
      : [];

  const snapshot: AnnouncementCreateFormSnapshot = {
    title: String(data.title ?? ""),
    description: String(data.description ?? ""),
    category: categorySlug,
    condition: (data.condition as AnnouncementCreateFormSnapshot["condition"]) ?? "used",
    currency,
    priceType: normalizedPriceType,
    price,
    priceHourly,
    countryCode,
    country: "",
    city,
    phoneCall,
    phoneWhatsApp,
    isPhoneSynced,
    experience: String(characteristics.experience ?? ""),
    studentSkillLevel: String(characteristics.studentSkillLevel ?? ""),
    qualification: String(characteristics.qualification ?? ""),
    equipmentType: equipmentTypeSlug,
    ballDiameter: String(characteristics.ballDiameter ?? ""),
    ballMaterial: String(characteristics.ballMaterial ?? ""),
    ballNumbering: String(characteristics.ballNumbering ?? "true"),
    cueBallColor: String(characteristics.cueBallColor ?? ""),
    tableSize: String(characteristics.tableSize ?? ""),
    tableMaterial: String(characteristics.tableMaterial ?? ""),
    tableSlabThickness: String(characteristics.tableSlabThickness ?? ""),
    tableFurnitureType: String(characteristics.tableFurnitureType ?? ""),
    tableManufacturer: String(characteristics.tableManufacturer ?? ""),
    furnitureKind: String(characteristics.furnitureKind ?? ""),
    cueCut: String(characteristics.cueCut ?? ""),
    cueMaterial: String(characteristics.cueMaterial ?? ""),
    cueComposition: String(characteristics.cueComposition ?? ""),
    cueManufacturer: String(characteristics.cueManufacturer ?? ""),
    accessoryType: String(characteristics.accessoryType ?? ""),
  };

  return {
    editorNumericId: Number.isFinite(data.id) ? data.id : null,
    snapshot,
    uploadedPhotos,
  };
}
