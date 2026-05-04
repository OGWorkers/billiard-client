"use client";

import { useEffect, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Image from "next/image";
import {
  Award,
  CircleDot,
  Clock,
  Edit,
  Factory,
  FileText,
  Gem,
  GraduationCap,
  Images,
  Layers3,
  MapPin,
  Megaphone,
  Package,
  PackageSearch,
  Palette,
  Phone,
  ReceiptText,
  Ruler,
  Save,
  ShieldCheck,
  Sofa,
  Telescope,
  Trash2,
  TreePine,
  Type,
  UserCog,
  X,
} from "lucide-react";
import AppSectionBandFresh from "@/components/layout/AppSectionBandFresh";
import type { BreadcrumbItem } from "@/components/layout/AppBreadcrumbs";
import Input from "@/components/form/InputComponent";
import SelectDropdown, { type SelectOption } from "@/components/form/SelectDropdown";
import ComboboxComponent from "@/components/form/ComboboxComponent";
import { geoService } from "@/services/geoService";
import PrimaryIconButton from "@/components/button/PrimaryIconButton";
import AuthRequiredState from "@/components/feedback/AuthRequiredState";
import ConfirmDialog from "@/components/feedback/ConfirmDialog";
import { useRequireAuth } from "@/hooks/useRequireAuth";
import { useToast } from "@/components/toast/ToastProvider";
import { getUserErrorMessage } from "@/utils/userError";
import { isValidContactPhone } from "@/utils/contactPhone";
import { uploadService } from "@/services/uploadService";
import { announcementService } from "@/services/announcementService";
import { toApiAssetUrl } from "@/lib/apiAsset";
import type { UpdateAnnouncementRequest, AnnouncementApiCategory, PriceType as ApiPriceType } from "@/types/announcement";
import {
  ANNOUNCEMENT_CUE_COMPOSITION_OPTIONS,
  ANNOUNCEMENT_MASTER_WORK_TYPE_OPTIONS,
  ANNOUNCEMENT_STUDENT_SKILL_OPTIONS,
} from "@/constants/announcementCharacteristics";
import { optionalWhatsAppForApi } from "@/utils/announcementWhatsApp";
import "@/styles/announcement/common.css";
import "@/styles/announcement/form.css";
import "@/app/(public)/contact/contact.css";

type Category = "equipment" | "coach" | "master" | "";
type PriceType = "fixed" | "negotiable" | "hourly" | "";
type ConditionType = "new" | "used";
type EquipmentType =
  | "ball"
  | "table"
  | "furniture"
  | "cue"
  | "accessory"
  | "chalk"
  | "cases"
  | "gloves"
  | "";
type CurrencyType = "KZT" | "USD" | "RUB";
const PHOTO_LIMIT = 5;
const DEFAULT_CURRENCY = "KZT";
const CURRENCY_OPTIONS: SelectOption[] = [
  { value: "KZT", label: "Тенге (KZT)" },
  { value: "USD", label: "Доллар США (USD)", disabled: true },
  { value: "RUB", label: "Российский рубль (RUB)", disabled: true },
];
const DESCRIPTION_MAX_LENGTH = 5000;

type AnnouncementDictionaries = {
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

const EMPTY_DICTIONARIES: AnnouncementDictionaries = {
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
    // { value: "chalk", label: "Мел" },
    // { value: "cases", label: "Кейсы" },
    // { value: "gloves", label: "Перчатки" },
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

async function loadAnnouncementDictionaries(): Promise<AnnouncementDictionaries> {
  const response = await fetch("/api/announcements/dictionaries", { method: "GET", cache: "no-store" });
  if (!response.ok) throw new Error("Failed to load dictionaries");
  return (await response.json()) as AnnouncementDictionaries;
}

function getBackendCategory(category: Category): AnnouncementApiCategory | null {
  if (category === "equipment") return "equipment";
  if (category === "coach") return "coach";
  if (category === "master") return "master";
  return null;
}

function getBackendSubcategory(category: Category, equipmentType: EquipmentType): string | null {
  if (category !== "equipment") return null;
  switch (equipmentType) {
    case "ball": return "balls";
    case "table": return "tables";
    case "cue": return "cues";
    case "furniture": return "furniture";
    case "accessory": return "accessories";
    case "chalk": return "chalk";
    case "cases": return "cases";
    case "gloves": return "gloves";
    default: return null;
  }
}

function getBackendPriceType(priceType: PriceType): ApiPriceType | null {
  if (priceType === "fixed" || priceType === "negotiable" || priceType === "hourly") return priceType;
  return null;
}

function nonEmpty(value: string): string | undefined {
  const normalized = value.trim();
  return normalized.length > 0 ? normalized : undefined;
}

export default function AnnouncementUpdatePageComponent() {
  const router = useRouter();
  const { showToast } = useToast();
  const { user, initialized, isAuthorized } = useRequireAuth();
  const params = useParams<{ id: string }>();
  const announcementId = params.id ?? "";
  /** PATCH/DELETE только по числовому id (slug в URL — только для GET). */
  const [editorNumericId, setEditorNumericId] = useState<number | null>(null);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState<Category>("");
  const [condition, setCondition] = useState<ConditionType>("used");
  const [priceType, setPriceType] = useState<PriceType>("");
  const [price, setPrice] = useState("");
  const [priceHourly, setPriceHourly] = useState("");
  const [currency, setCurrency] = useState<CurrencyType>(DEFAULT_CURRENCY);
  const [city, setCity] = useState("");
  const [phoneCall, setPhoneCall] = useState("");
  const [phoneWhatsApp, setPhoneWhatsApp] = useState("");
  const [isPhoneSynced, setIsPhoneSynced] = useState(false);
  const [experience, setExperience] = useState("");
  const [studentSkillLevel, setStudentSkillLevel] = useState("");
  const [qualification, setQualification] = useState("");
  const [country, setCountry] = useState("");
  const [countryCode, setCountryCode] = useState("");
  const [countries, setCountries] = useState<{ value: string; label: string }[]>([]);
  const [cities, setCities] = useState<{ value: string; label: string }[]>([]);
  const [equipmentType, setEquipmentType] = useState<EquipmentType>("");
  const [ballDiameter, setBallDiameter] = useState("");
  const [ballMaterial, setBallMaterial] = useState("");
  const [ballNumbering, setBallNumbering] = useState("true");
  const [cueBallColor, setCueBallColor] = useState("");

  const [tableSize, setTableSize] = useState("");
  const [tableMaterial, setTableMaterial] = useState("");
  const [tableSlabThickness, setTableSlabThickness] = useState("");
  const [tableFurnitureType, setTableFurnitureType] = useState("");
  const [tableManufacturer, setTableManufacturer] = useState("");
  const [furnitureKind, setFurnitureKind] = useState("");
  const [cueCut, setCueCut] = useState("");
  const [cueMaterial, setCueMaterial] = useState("");
  const [cueComposition, setCueComposition] = useState("");
  const [cueManufacturer, setCueManufacturer] = useState("");
  const [accessoryType, setAccessoryType] = useState("");
  const [uploadedPhotos, setUploadedPhotos] = useState<string[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [dictionaries, setDictionaries] = useState<AnnouncementDictionaries | null>(null);
  const [isDictionariesLoading, setIsDictionariesLoading] = useState(true);
  const [attemptedSubmit, setAttemptedSubmit] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    let cancelled = false;
    async function bootstrapDictionaries() {
      try {
        const data = await loadAnnouncementDictionaries();
        if (!cancelled) setDictionaries(data);
      } catch {
        if (!cancelled) setDictionaries(EMPTY_DICTIONARIES);
      } finally {
        if (!cancelled) setIsDictionariesLoading(false);
      }
    }
    void bootstrapDictionaries();
    return () => {
      cancelled = true;
    };
  }, []);

  // Load countries
  useEffect(() => {
    const loadCountries = async () => {
      try {
        const data = await geoService.getCountries();
        const normalized = data.map((country) => ({
          value: country.code,
          label: country.name,
        }));
        setCountries(normalized);
      } catch (error) {
        console.error("Failed to load countries:", error);
      }
    };

    loadCountries();
  }, []);

  // Load cities when country changes
  useEffect(() => {
    if (!countryCode) return;

    const loadCities = async () => {
      try {
        const data = await geoService.getCities(countryCode);
        const normalized = data.map((city) => ({
          value: city,
          label: city,
        }));
        setCities(normalized);
      } catch (error) {
        console.error("Failed to load cities:", error);
      }
    };

    loadCities();
  }, [countryCode]);

  // Sync country display name when countries list or countryCode changes
  useEffect(() => {
    if (!countryCode || countries.length === 0) return;
    const found = countries.find((c) => c.value === countryCode);
    if (found) setCountry(found.label);
  }, [countryCode, countries]);

  // Phone formatting functions
  function formatPhoneNumber(value: string): string {
    if (!value) return "";

    // Remove all non-digit characters
    const digits = value.replace(/\D/g, "");

    // Check if starts with 7 or 8, if not add 7
    let processedDigits = digits;
    if (digits.length > 0 && !digits.startsWith("7") && !digits.startsWith("8")) {
      processedDigits = "7" + digits.slice(0, 10);
    } else if (digits.startsWith("8")) {
      processedDigits = "7" + digits.slice(1, 11);
    } else if (digits.startsWith("7")) {
      processedDigits = digits.slice(0, 11);
    }

    // Limit to 11 digits (7 + 10 digits)
    processedDigits = processedDigits.slice(0, 11);

    // Format the number
    if (processedDigits.length <= 1) {
      return processedDigits;
    }

    let result = processedDigits.substring(0, 1);

    const part2 = processedDigits.substring(1, 4);
    if (part2) {
      result += ` ${part2}`;
    }

    const part3 = processedDigits.substring(4, 7);
    if (part3) {
      result += ` ${part3}`;
    }

    const part4 = processedDigits.substring(7, 9);
    if (part4) {
      result += `-${part4}`;
    }

    const part5 = processedDigits.substring(9, 11);
    if (part5) {
      result += `-${part5}`;
    }

    return result;
  };

  function handlePhoneCallChange(value: string) {
    const formatted = formatPhoneNumber(value);
    setPhoneCall(formatted);
    if (isPhoneSynced) {
      setPhoneWhatsApp(formatted);
    }
  }

  function handlePhoneWhatsAppChange(value: string) {
    const formatted = formatPhoneNumber(value);
    setPhoneWhatsApp(formatted);
    if (isPhoneSynced) {
      setPhoneCall(formatted);
    }
  }

  function handlePhoneSyncChange(synced: boolean) {
    setIsPhoneSynced(synced);
    if (synced && phoneCall) {
      setPhoneWhatsApp(phoneCall);
    }
  }

  const dict = dictionaries ?? EMPTY_DICTIONARIES;
  const isEquipment = category === "equipment";
  const isCoach = category === "coach";
  const isMaster = category === "master";
  const photoCountLabel = useMemo(() => `${uploadedPhotos.filter((photo) => photo.trim().length > 0).length}/${PHOTO_LIMIT}`, [uploadedPhotos]);
  const isTitleValid = title.trim().length >= 3;
  const isCategoryValid = category.trim().length > 0;
  const isPriceTypeValid = priceType.trim().length > 0;
  const isDescriptionValid =
    description.trim().length >= 10 && description.trim().length <= DESCRIPTION_MAX_LENGTH;
  const isCityValid = city.trim().length > 0;
  const isPhoneCallValid = isValidContactPhone(phoneCall);
  const isPhoneWhatsAppValid = isValidContactPhone(phoneWhatsApp);
  const isPriceValid = priceType === "negotiable" || (
    priceType === "fixed" ? (Number(price) > 0 && Number.isFinite(Number(price))) :
      priceType === "hourly" ? (Number(priceHourly) > 0 && Number.isFinite(Number(priceHourly))) :
        false
  );
  const isCurrencyValid = priceType === "negotiable" || currency.trim().length > 0;
  const isEquipmentTypeValid = !isEquipment || equipmentType.trim().length > 0;
  const isConditionValid = !isEquipment || condition.trim().length > 0;
  const MASTER_WORK_TYPES = new Set(["repair", "maintenance", "installation", "consultation"]);
  const isMasterWorkTypeValid =
    !isMaster || (qualification.trim().length > 0 && MASTER_WORK_TYPES.has(qualification));

  function getValidationMessage(): string {
    if (!isTitleValid) return "Заголовок — не менее 3 символов.";
    if (!isDescriptionValid) return "Описание — от 10 до 5000 символов.";
    if (!isCategoryValid) return "Выберите категорию объявления.";
    if (!isPriceTypeValid) return "Выберите тип цены.";

    if (!isCityValid) return "Выберите город.";
    if (!isPhoneCallValid) return "Укажите корректный номер телефона (формат: +7 XXX XXX XX XX).";
    if (!isPriceValid) {
      if (priceType === "fixed") return "Введите корректную фиксированную цену.";
      if (priceType === "hourly") return "Введите корректную почасовую цену.";
      return "Проверьте цену.";
    }
    if (!isCurrencyValid) return "Выберите валюту.";
    if (!isEquipmentTypeValid) return "Выберите подкатегорию оборудования.";
    if (!isConditionValid) return "Выберите состояние товара.";
    if (!isMasterWorkTypeValid) return "Выберите тип работ.";
    return "Проверьте заполнение формы.";
  }

  useEffect(() => {
    if (!initialized) return;
    if (user?.type === "physical") {
      router.replace("/announcement");
    }
  }, [initialized, router, user?.type]);

  function updatePhoto(index: number, dataUrl: string) {
    setUploadedPhotos((prev) => prev.map((item, idx) => (idx === index ? dataUrl : item)));
  }

  function addMultiplePhotos(files: FileList) {
    const remainingSlots = PHOTO_LIMIT - uploadedPhotos.length;
    const filesToProcess = Math.min(files.length, remainingSlots);

    for (let i = 0; i < filesToProcess; i++) {
      const file = files[i];
      if (file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onload = () => {
          const result = typeof reader.result === "string" ? reader.result : null;
          if (result) {
            setUploadedPhotos(prev => {
              const updated = [...prev];
              const emptyIndex = updated.findIndex(photo => photo === "");
              if (emptyIndex !== -1) {
                updated[emptyIndex] = result;
              } else if (updated.length < PHOTO_LIMIT) {
                updated.push(result);
              }
              return updated;
            });
          }
        };
        reader.readAsDataURL(file);
      }
    }
  }

  function handleDragOver(e: React.DragEvent) {
    e.preventDefault();
    setIsDragging(true);
  }

  function handleDragLeave(e: React.DragEvent) {
    e.preventDefault();
    setIsDragging(false);
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault();
    setIsDragging(false);
    const files = e.dataTransfer.files;
    if (files.length > 0) {
      addMultiplePhotos(files);
    }
  }

  function handleMultipleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const files = e.target.files;
    if (files && files.length > 0) {
      addMultiplePhotos(files);
    }
  }

  function removePhotoField(index: number) {
    setUploadedPhotos((prev) => (prev.length === 0 ? [] : prev.filter((_, idx) => idx !== index)));
  }
  function handleSubmit() {
    setAttemptedSubmit(true);
    setSaveError(null);
    const hasInvalid =
      !isTitleValid ||
      !isDescriptionValid ||
      !isCategoryValid ||
      !isPriceTypeValid ||
      !isCityValid ||
      !isPhoneCallValid ||
      !isPriceValid ||
      !isCurrencyValid ||
      !isEquipmentTypeValid ||
      !isConditionValid ||
      !isMasterWorkTypeValid;
    if (hasInvalid) {
      const message = getValidationMessage();
      setSaveError(message);
      showToast({
        variant: "error",
        title: "Проверьте форму объявления",
        message,
      });
      return;
    }

    void (async () => {
      try {
        const uploadedImageUrls = await uploadService.resolveImageSourcesToUrls(
          "announcements",
          uploadedPhotos,
        );

        const backendCategory = getBackendCategory(category);
        const backendSubcategory = getBackendSubcategory(category, equipmentType);
        const backendPriceType = getBackendPriceType(priceType);

        if (!backendCategory || !backendPriceType) {
          throw new Error("Не удалось подготовить данные для отправки.");
        }
        if (isEquipment && !backendSubcategory) {
          throw new Error("Для оборудования выберите подкатегорию.");
        }
        const patchId = editorNumericId;
        if (patchId == null || !Number.isFinite(patchId)) {
          throw new Error("Не удалось определить id объявления для сохранения.");
        }

        const characteristics: UpdateAnnouncementRequest["characteristics"] = {
          ...(isCoach || isMaster ? { experience: nonEmpty(experience) } : {}),
          ...(isCoach || isMaster ? { qualification: nonEmpty(qualification) } : {}),
          ...(isCoach ? { studentSkillLevel: nonEmpty(studentSkillLevel) } : {}),
          ...(isEquipment && equipmentType === "ball"
            ? {
                ballDiameter: nonEmpty(ballDiameter),
                ballMaterial: nonEmpty(ballMaterial),
                ballNumbering: nonEmpty(ballNumbering),
                cueBallColor: nonEmpty(cueBallColor),
              }
            : {}),
          ...(isEquipment && equipmentType === "table"
            ? {
                tableManufacturer: nonEmpty(tableManufacturer),
                tableSize: nonEmpty(tableSize),
                tableMaterial: nonEmpty(tableMaterial),
                tableSlabThickness: nonEmpty(tableSlabThickness),
                tableFurnitureType: nonEmpty(tableFurnitureType),
              }
            : {}),
          ...(isEquipment && equipmentType === "furniture"
            ? { furnitureKind: nonEmpty(furnitureKind) }
            : {}),
          ...(isEquipment && equipmentType === "cue"
            ? {
                cueCut: nonEmpty(cueCut),
                cueMaterial: nonEmpty(cueMaterial),
                cueComposition: nonEmpty(cueComposition),
                cueManufacturer: nonEmpty(cueManufacturer),
              }
            : {}),
          ...(isEquipment && equipmentType === "accessory"
            ? { accessoryType: nonEmpty(accessoryType) }
            : {}),
        };

        const hasCharacteristics = Object.values(characteristics).some(
          (value) => typeof value === "string" && value.length > 0,
        );

        const rootMaterial =
          isEquipment && equipmentType === "ball"
            ? nonEmpty(ballMaterial)
            : isEquipment && equipmentType === "table"
              ? nonEmpty(tableMaterial)
              : isEquipment && equipmentType === "cue"
                ? nonEmpty(cueMaterial)
                : undefined;

        const payload: UpdateAnnouncementRequest = {
          title: title.trim(),
          description: description.trim(),
          category: backendCategory,
          ...(isEquipment && backendSubcategory ? { subcategory: backendSubcategory } : {}),
          ...(isEquipment ? { condition } : {}),
          priceType: backendPriceType,
          currency: backendPriceType === "negotiable" ? DEFAULT_CURRENCY : currency,
          price:
            backendPriceType === "fixed"
              ? Number(price || 0)
              : backendPriceType === "hourly"
                ? Number(priceHourly || 0)
                : 0,
          countryCode: countryCode || undefined,
          city,
          phone: phoneCall,
          whatsAppPhone: optionalWhatsAppForApi(phoneCall, phoneWhatsApp),
          images: uploadedImageUrls,
          ...(rootMaterial ? { material: rootMaterial } : {}),
          characteristics: hasCharacteristics ? characteristics : undefined,
        };

        await announcementService.update(patchId, payload);
        showToast({
          variant: "success",
          title: "Объявление обновлено",
          message: "Изменения сохранены.",
        });
        router.push(`/announcement/${patchId}`);
      } catch (error) {
        const message = getUserErrorMessage(
          error,
          "Не удалось обновить объявление. Проверьте заполненные поля.",
        );
        setSaveError(message);
        showToast({
          variant: "error",
          title: "Ошибка обновления объявления",
          message,
        });
      }
    })();
  }
  function handleDeleteClick() {
    setIsDeleteDialogOpen(true);
  }

  function handleDeleteConfirm() {
    if (isDeleting) return;
    setIsDeleting(true);
    void (async () => {
      try {
        const delId = editorNumericId;
        if (delId == null || !Number.isFinite(delId)) {
          throw new Error("Не удалось определить id объявления для удаления.");
        }
        await announcementService.delete(delId);
        showToast({
          variant: "success",
          title: "Объявление удалено",
          message: "Объявление успешно удалено.",
        });
        setIsDeleteDialogOpen(false);
        router.push("/announcement");
      } catch (error) {
        const message = getUserErrorMessage(error, "Не удалось удалить объявление.");
        setSaveError(message);
        showToast({
          variant: "error",
          title: "Ошибка удаления объявления",
          message,
        });
      } finally {
        setIsDeleting(false);
      }
    })();
  }

  useEffect(() => {
    let cancelled = false;
    async function bootstrapAnnouncement() {
      try {
        const data = await announcementService.getById(announcementId.trim());
        if (cancelled) return;
        setEditorNumericId(Number.isFinite(data.id) ? data.id : null);
        const characteristics = data.characteristics ?? {};

        // Backend may return category as plain string OR as {category: string} object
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

        const EQUIPMENT_SUBCATEGORIES = new Set([
          "balls",
          "tables",
          "cues",
          "chalk",
          "cases",
          "gloves",
          "accessories",
          "furniture",
        ]);
        let categorySlug: Category = "master";
        if (categoryCategory === "equipment" || EQUIPMENT_SUBCATEGORIES.has(resolvedSubcategory)) {
          categorySlug = "equipment";
        } else if (categoryCategory === "coach" || resolvedSubcategory === "coach") {
          categorySlug = "coach";
        } else if (categoryCategory === "master" || resolvedSubcategory === "master") {
          categorySlug = "master";
        }

        const equipmentTypeMap: Record<string, EquipmentType> = {
          balls: "ball",
          tables: "table",
          cues: "cue",
          chalk: "chalk",
          cases: "cases",
          gloves: "gloves",
          accessories: "accessory",
          furniture: "furniture",
        };
        const equipmentTypeSlug: EquipmentType =
          categorySlug === "equipment"
            ? equipmentTypeMap[resolvedSubcategory] ?? ""
            : "";

        setTitle(String(data.title ?? ""));
        setDescription(String(data.description ?? ""));
        setCategory(categorySlug);
        setCondition((data.condition as ConditionType) ?? "used");
        const normalizedPriceType = (
          (String(data.priceType) === "range" ? "negotiable" : data.priceType) ?? "fixed"
        ) as PriceType;
        setPriceType(normalizedPriceType);
        if (normalizedPriceType === "hourly") {
          setPriceHourly(String(data.price ?? ""));
          setPrice("");
        } else {
          setPrice(String(data.price ?? ""));
          setPriceHourly("");
        }
        const apiCurrency = String(data.currency ?? DEFAULT_CURRENCY).toUpperCase();
        setCurrency(
          apiCurrency === "KZT" || apiCurrency === "USD" || apiCurrency === "RUB"
            ? (apiCurrency as CurrencyType)
            : DEFAULT_CURRENCY,
        );
        setCountryCode(String(data.countryCode ?? ""));
        setCity(String(data.city ?? ""));
        setPhoneCall(String(data.phone ?? ""));
        setPhoneWhatsApp(String(data.whatsAppPhone ?? data.phone ?? ""));
        setEquipmentType(equipmentTypeSlug);
        setExperience(String(characteristics.experience ?? ""));
        setStudentSkillLevel(String(characteristics.studentSkillLevel ?? ""));
        setQualification(String(characteristics.qualification ?? ""));
        setBallDiameter(String(characteristics.ballDiameter ?? ""));
        setBallMaterial(String(characteristics.ballMaterial ?? ""));
        setBallNumbering(String(characteristics.ballNumbering ?? "true"));
        setCueBallColor(String(characteristics.cueBallColor ?? ""));
        setTableSize(String(characteristics.tableSize ?? ""));
        setTableMaterial(String(characteristics.tableMaterial ?? ""));
        setTableSlabThickness(String(characteristics.tableSlabThickness ?? ""));
        setTableFurnitureType(String(characteristics.tableFurnitureType ?? ""));
        setTableManufacturer(String(characteristics.tableManufacturer ?? ""));
        setFurnitureKind(String(characteristics.furnitureKind ?? ""));
        setCueCut(String(characteristics.cueCut ?? ""));
        setCueMaterial(String(characteristics.cueMaterial ?? ""));
        setCueComposition(String(characteristics.cueComposition ?? ""));
        setCueManufacturer(String(characteristics.cueManufacturer ?? ""));
        setAccessoryType(String(characteristics.accessoryType ?? ""));

        if (Array.isArray(data.images) && data.images.length > 0) {
          setUploadedPhotos(
            data.images.map((url: string) => toApiAssetUrl(url) ?? url).filter(Boolean)
          );
        }
      } catch {
        // keep local defaults
      }
    }
    if (announcementId) {
      void bootstrapAnnouncement();
    }
    return () => {
      cancelled = true;
    };
  }, [announcementId]);

  const announcementEditBreadcrumbs = useMemo((): BreadcrumbItem[] => {
    const detailHref = `/announcement/${announcementId}`;
    const titleLabel = title.trim() || "Объявление";
    return [
      { label: "Главная", href: "/" },
      { label: "Объявления", href: "/announcement" },
      { label: titleLabel, href: detailHref },
      { label: "Редактирование" },
    ];
  }, [announcementId, title]);

  if (!announcementId) {
    router.push("/announcement");
    return null;
  }

  if (!isAuthorized) {
    return <AuthRequiredState initialized={initialized} />;
  }

  if (user?.type === "physical") {
    return null;
  }

  return (
    <main className="page-shell">
      <div className="page-shell__wrap max-w w-full">
        <AppSectionBandFresh
          greenTitle="Лента платформы"
          title="Редактировать объявление"
          type="announcement"
          icon={Megaphone}
          filters={false}
          manager={true}
          breadcrumbItems={announcementEditBreadcrumbs}
        />
        <section className="announcement-page_update">
          <div className="announcement-card card-surface announcement-form">
            <h2 className="announcement-card__title announcement-form__title">
              <Save size={18} />
              <span>Редактирование объявления</span>
            </h2>
            {isDictionariesLoading ? <p className="announcement-card__text">Загрузка справочников...</p> : null}
            <div className="announcement-form__grid">
              <Input label="Заголовок" required value={title} onChange={setTitle} placeholder="Например: Кий ручной работы" leadingIcon={<FileText size={16} />} invalid={attemptedSubmit && !isTitleValid} />
              <SelectDropdown label="Тип цены" required value={priceType} options={dict.priceTypeOptions} onChange={(value) => setPriceType(value as PriceType)} ariaLabel="Тип цены" leadingIcon={<ReceiptText size={16} />} invalid={attemptedSubmit && !isPriceTypeValid} />
              {priceType && (
                <>
                  {priceType === "fixed" && (
                    <Input
                      label="Цена"
                      type="number"
                      value={price}
                      onChange={setPrice}
                      placeholder="Введите сумму"
                      leadingIcon={<Telescope size={16} />}
                      invalid={attemptedSubmit && !isPriceValid}
                    />
                  )}
                  {priceType === "hourly" && (
                    <Input
                      label="Цена за час"
                      type="number"
                      value={priceHourly}
                      onChange={setPriceHourly}
                      placeholder="Введите почасовую ставку"
                      leadingIcon={<Clock size={16} />}
                      invalid={attemptedSubmit && !isPriceValid}
                    />
                  )}
                  {priceType !== "negotiable" && (
                    <SelectDropdown
                      label="Валюта"
                      required
                      value={currency}
                      options={CURRENCY_OPTIONS}
                      onChange={(value) => setCurrency(value as CurrencyType)}
                      ariaLabel="Валюта"
                      leadingIcon={<ReceiptText size={16} />}
                      invalid={attemptedSubmit && !isCurrencyValid}
                    />
                  )}
                </>
              )}
              <ComboboxComponent
                items={countries}
                label="Выберите страну"
                value={country}
                placeholder="Страна"
                getKey={(item) => item.value}
                getValue={(item) => item.label}
                onChange={(key, value) => {
                  setCountryCode(key);
                  setCountry(value);
                  setCity(""); // Reset city when country changes
                }}
                leadingIcon={<MapPin size={16} />}
              />
              <ComboboxComponent
                items={cities}
                label="Выберите город"
                value={city}
                placeholder="Город"
                getKey={(item) => item.value}
                getValue={(item) => item.label}
                onChange={(_, value) => setCity(value)}
                leadingIcon={<MapPin size={16} />}
              />
              <div>
                <Input
                  label="Телефон (для звонков)"
                  required
                  type="tel"
                  value={phoneCall}
                  onChange={handlePhoneCallChange}
                  placeholder="+7 700 000 00 00"
                  leadingIcon={<Phone size={16} />}
                  invalid={attemptedSubmit && !isPhoneCallValid}
                />
                <div className="announcement-form__sync-checkbox">
                  <label>
                    <input
                      type="checkbox"
                      checked={isPhoneSynced}
                      onChange={(e) => handlePhoneSyncChange(e.target.checked)}
                    />
                    WhatsApp совпадает с номером телефона
                  </label>
                </div>
              </div>

              <div>
                <Input
                  label="WhatsApp"
                  required
                  type="tel"
                  value={phoneWhatsApp}
                  onChange={handlePhoneWhatsAppChange}
                  placeholder="+7 700 000 00 00"
                  leadingIcon={<Phone size={16} />}
                  invalid={attemptedSubmit && !isPhoneWhatsAppValid}
                />

              </div>
              <SelectDropdown label="Категория" required value={category} options={dict.categoryOptions} onChange={(value) => setCategory(value as Category)} ariaLabel="Категория объявления" leadingIcon={<PackageSearch size={16} />} invalid={attemptedSubmit && !isCategoryValid} />
              {isEquipment && (
                <SelectDropdown label="Состояние товара" required value={condition} options={dict.conditionOptions} onChange={(value) => setCondition(value as ConditionType)} ariaLabel="Состояние товара" leadingIcon={<ShieldCheck size={16} />} invalid={attemptedSubmit && !isConditionValid} />
              )}
              {isEquipment && (
                <SelectDropdown label="Подкатегория оборудования" required value={equipmentType} options={dict.equipmentOptions} onChange={(value) => setEquipmentType(value as EquipmentType)} ariaLabel="Подкатегория оборудования" leadingIcon={<Layers3 size={16} />} invalid={attemptedSubmit && !isEquipmentTypeValid} />
              )}

              {/* Equipment-specific filters */}
              {isEquipment && equipmentType === "ball" && (
                <>
                  <Input
                    label="Диаметр шаров"
                    type="number"
                    min={0}
                    step={1}
                    value={ballDiameter}
                    onChange={setBallDiameter}
                    placeholder="Например: 57 (мм)"
                    leadingIcon={<CircleDot size={16} />}
                  />
                  <Input label="Материал шаров" value={ballMaterial} onChange={setBallMaterial} placeholder="Например: фенол" leadingIcon={<Gem size={16} />} />
                  {/* <Input
                    label="Цвет cue-шара"
                    value={cueBallColor}
                    onChange={setCueBallColor}
                    placeholder="Например: белый / жёлтый"
                    leadingIcon={<CircleDot size={16} />}
                  /> */}
                  <SelectDropdown
                    label="Нумерация"
                    value={ballNumbering}
                    options={[
                      { value: "true", label: "Есть" },
                      { value: "false", label: "Нет" },
                    ]}
                    onChange={setBallNumbering}
                    ariaLabel="Нумерация шаров"
                    leadingIcon={<Type size={16} />}
                  />
                </>
              )}

              {isEquipment && equipmentType === "table" && (
                <>
                  <Input
                    label="Производитель стола"
                    value={tableManufacturer}
                    onChange={setTableManufacturer}
                    placeholder="Например: Brunswick"
                    leadingIcon={<Factory size={16} />}
                  />
                  <Input label="Размер стола" value={tableSize} onChange={setTableSize} placeholder="Например: 284 x 142 см" leadingIcon={<Ruler size={16} />} />
                  <Input label="Материал стола" value={tableMaterial} onChange={setTableMaterial} placeholder="Например: сланец" leadingIcon={<Factory size={16} />} />
                  <Input
                    label="Толщина плиты"
                    type="number"
                    min={0}
                    step={1}
                    value={tableSlabThickness}
                    onChange={setTableSlabThickness}
                    placeholder="Например: 25 (мм)"
                    leadingIcon={<Sofa size={16} />}
                  />
                  <Input
                    label="Обивка / отделка стола"
                    value={tableFurnitureType}
                    onChange={setTableFurnitureType}
                    placeholder="Например: кожа, лён"
                    leadingIcon={<Palette size={16} />}
                  />
                </>
              )}

              {isEquipment && equipmentType === "furniture" && (
                <Input
                  label="Вид мебели"
                  value={furnitureKind}
                  onChange={setFurnitureKind}
                  placeholder="Например: стулья, стойки для киев, светильники"
                  leadingIcon={<Sofa size={16} />}
                />
              )}

              {isEquipment && equipmentType === "cue" && (
                <>
                  <Input label="Запил кия" value={cueCut} onChange={setCueCut} placeholder="Например: венский, плоский" leadingIcon={<Palette size={16} />} />
                  <Input label="Материал кия" value={cueMaterial} onChange={setCueMaterial} placeholder="Например: карбон" leadingIcon={<TreePine size={16} />} />
                  <SelectDropdown
                    label="Состав кия"
                    value={cueComposition}
                    options={dict.cueCompositionOptions}
                    onChange={setCueComposition}
                    ariaLabel="Состав кия"
                    leadingIcon={<Layers3 size={16} />}
                  />
                  <Input
                    label="Производитель кия"
                    value={cueManufacturer}
                    onChange={setCueManufacturer}
                    placeholder="Например: Predator"
                    leadingIcon={<Factory size={16} />}
                  />
                </>
              )}

              {isEquipment && equipmentType === "accessory" && (
                <Input
                  label="Тип аксессуара"
                  value={accessoryType}
                  onChange={setAccessoryType}
                  placeholder="Например: мостик, треугольник, держатель мела"
                  leadingIcon={<Package size={16} />}
                />
              )}
              {isCoach && (
                <SelectDropdown
                  label="Уровень учеников"
                  value={studentSkillLevel}
                  options={ANNOUNCEMENT_STUDENT_SKILL_OPTIONS}
                  onChange={setStudentSkillLevel}
                  ariaLabel="Уровень учеников (studentSkillLevel)"
                  leadingIcon={<GraduationCap size={16} />}
                />
              )}
              {isCoach || isMaster ? (
                <Input
                  label="Опыт специалиста"
                  type="number"
                  min={0}
                  step={1}
                  value={experience}
                  onChange={setExperience}
                  placeholder="Лет опыта, например: 7"
                  leadingIcon={<UserCog size={16} />}
                />
              ) : null}
              {isCoach ? (
                <Input
                  label="Квалификация / звание"
                  value={qualification}
                  onChange={setQualification}
                  placeholder="Например: КМС, сертифицированный тренер"
                  leadingIcon={<Award size={16} />}
                />
              ) : null}
              {isMaster ? (
                <SelectDropdown
                  label="Тип работы"
                  required
                  value={qualification}
                  options={ANNOUNCEMENT_MASTER_WORK_TYPE_OPTIONS}
                  onChange={setQualification}
                  ariaLabel="Тип работы"
                  leadingIcon={<Award size={16} />}
                  invalid={attemptedSubmit && !isMasterWorkTypeValid}
                />
              ) : null}
            </div>
            <div className="announcement-form__group">
              <h3 className="announcement-form__subtitle"><Edit size={16} /><span>Описание</span></h3>
              <label className="contact-field contact-field--textarea">
                <span className="app-input__label">
                  Текст объявления
                  <span className="app-input__label-star" aria-hidden="true">
                    *
                  </span>
                </span>
                <div className="contact-field__textarea-wrap">
                  <Edit size={14} />
                  <textarea
                    value={description}
                    placeholder="Описание"
                    onChange={(event) => setDescription(event.target.value.slice(0, DESCRIPTION_MAX_LENGTH))}
                    maxLength={DESCRIPTION_MAX_LENGTH}
                    className=""
                    rows={6}
                  />
                </div>
                <div className="contact-field__meta">
                  <span style={{ fontSize: "var(--fs-md)" }}>Минимум 10 символов</span>
                  <span style={{ fontSize: "var(--fs-md)" }}>{description.length}/{DESCRIPTION_MAX_LENGTH}</span>
                </div>
              </label>
            </div>
            <div className="announcement-form__group">
              <div className="announcement-form__media-head">
                <h3 className="announcement-form__subtitle"><Images size={16} /><span>Фото ({photoCountLabel})</span></h3>
                <span className="announcement-form__hint">Лимит: {PHOTO_LIMIT} изображений</span>
              </div>
              
              {/* Drag and Drop Zone */}
              <div 
                className={`announcement-form__drop-zone ${isDragging ? 'announcement-form__drop-zone--dragging' : ''}`}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
              >
                <div className="announcement-form__drop-zone-content">
                  <Images size={32} />
                  <div>
                    <p>Перетащите фото сюда или <label className="announcement-form__drop-zone-link">выберите файлы
                      <input
                        type="file"
                        multiple
                        accept="image/*"
                        onChange={handleMultipleFileSelect}
                        className="announcement-form__drop-zone-input"
                      />
                    </label></p>
                    <small>Можно выбрать несколько файлов одновременно</small>
                  </div>
                </div>
              </div>

              <div className="announcement-form__photos">
                {uploadedPhotos.map((photoDataUrl, index) => (
                  <div key={`photo-${index}`} className="announcement-form__photo-row">
                    <div className="announcement-form__photo-preview">
                      {photoDataUrl ? (
                        <Image
                          src={toApiAssetUrl(photoDataUrl)}
                          alt={`Фото #${index + 1}`}
                          className="announcement-form__photo-img"
                          width={120}      
                          height={120}     
                          unoptimized      
                          style={{ objectFit: 'cover' }}
                        />
                      ) : (
                        <div className="announcement-form__photo-placeholder">
                          <Images size={24} />
                          <span>Фото #${index + 1}</span>
                        </div>
                      )}
                    </div>
                    <label className="announcement-form__upload-field">
                      {photoDataUrl ? "Заменить фото" : "Выбрать фото"}
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(event) => {
                          const file = event.target.files?.[0];
                          if (!file) return;
                          const reader = new FileReader();
                          reader.onload = () => {
                            const result = typeof reader.result === "string" ? reader.result : null;
                            if (result) updatePhoto(index, result);
                          };
                          reader.readAsDataURL(file);
                        }}
                      />
                    </label>
                    <button type="button" className="announcement-form__remove-photo" onClick={() => removePhotoField(index)} aria-label={`Удалить фото ${index + 1}`}>
                      <X size={16} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
            {saveError ? (
              <div className="auth-alert auth-alert--error" role="alert">
                {saveError}
              </div>
            ) : null}
            <div className="announcement-form__actions announcement-form__actions--submit">
              <PrimaryIconButton text="Отмена" icon={X} onClick={() => router.push(`/announcement/${announcementId}`)} />
              <PrimaryIconButton text="Удалить" icon={Trash2} onClick={handleDeleteClick} />
              <PrimaryIconButton text="Сохранить изменения" icon={Save} onClick={handleSubmit} />
            </div>
          </div>
        </section>
      </div>
      <ConfirmDialog
        isOpen={isDeleteDialogOpen}
        title="Удалить объявление?"
        description="Объявление будет удалено без возможности восстановления."
        confirmText="Удалить"
        isConfirming={isDeleting}
        onCancel={() => setIsDeleteDialogOpen(false)}
        onConfirm={handleDeleteConfirm}
      />
    </main>
  );
}
