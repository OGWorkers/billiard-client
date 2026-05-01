"use client";

import { useEffect, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Image from "next/image";
import {
  Award,
  ArrowDown,
  ArrowUp,
  CircleDot,
  Clock,
  Edit,
  Eye,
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
  Plus,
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
  Wrench,
  X,
} from "lucide-react";
import AppSectionBandFresh from "@/components/layout/AppSectionBandFresh";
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
import type { UpdateAnnouncementRequest, AnnouncementCategoryType, PriceType as ApiPriceType } from "@/types/announcement";
import "@/styles/announcement/common.css";
import "@/styles/announcement/form.css";
import "@/app/(public)/contact/contact.css";

type Category = "equipment" | "coach" | "master" | "";
type PriceType = "fixed" | "negotiable" | "hourly" | "range" | "";
type ConditionType = "new" | "used";
type EquipmentType =
  | "ball" | "table" | "furniture" | "cue" | "accessory"
  | "beginner" | "intermediate" | "advanced" | "professional" // Уровни тренера
  | "repair" | "maintenance" | "installation" | "consultation" // Типы работ мастера
  | "";
const PHOTO_LIMIT = 5;

type AnnouncementDictionaries = {
  cityOptions: SelectOption[];
  categoryOptions: SelectOption[];
  priceTypeOptions: SelectOption[];
  conditionOptions: SelectOption[];
  equipmentOptions: SelectOption[];
  coachSubcategoryOptions: SelectOption[];
  masterSubcategoryOptions: SelectOption[];
  ballDiameterOptions: SelectOption[];
  ballMaterialOptions: SelectOption[];
  cueBallColorOptions: SelectOption[];
  tableSizeOptions: SelectOption[];
  tableMaterialOptions: SelectOption[];
  tableSlabOptions: SelectOption[];
  furnitureOptions: SelectOption[];
  cueViewOptions: SelectOption[];
  cueTrimmingOptions: SelectOption[];
  cueMaterialOptions: SelectOption[];
  cueCompositionOptions: SelectOption[];
  accessoryOptions: SelectOption[];
  masterActionOptions: SelectOption[];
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
    { value: "range", label: "Диапазон" },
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
  coachSubcategoryOptions: [
    { value: "", label: "Выберите уровень" },
    { value: "beginner", label: "Начинающим" },
    { value: "intermediate", label: "Средний уровень" },
    { value: "advanced", label: "Продвинутый" },
    { value: "professional", label: "Профессионалам" },
  ],
  masterSubcategoryOptions: [
    { value: "", label: "Выберите тип работ" },
    { value: "repair", label: "Ремонт" },
    { value: "maintenance", label: "Обслуживание" },
    { value: "installation", label: "Установка" },
    { value: "consultation", label: "Консультация" },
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
  cueBallColorOptions: [
    { value: "", label: "Цвет прицельного шара" },
    { value: "white", label: "Белый" },
    { value: "yellow", label: "Желтый" },
    { value: "red", label: "Красный" },
    { value: "blue", label: "Синий" },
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
  cueViewOptions: [
    { value: "", label: "Вид" },
    { value: "one-piece", label: "Односоставной" },
    { value: "two-piece", label: "Двухсоставной" },
  ],
  cueTrimmingOptions: [
    { value: "", label: "Отделка" },
    { value: "leather", label: "Кожа" },
    { value: "linen", label: "Лен" },
  ],
  cueMaterialOptions: [
    { value: "", label: "Материал" },
    { value: "wood", label: "Дерево" },
    { value: "carbon", label: "Карбон" },
  ],
  cueCompositionOptions: [
    { value: "", label: "Состав" },
    { value: "maple", label: "Клен" },
    { value: "ash", label: "Ясень" },
  ],
  accessoryOptions: [
    { value: "", label: "Тип аксессуаров" },
    { value: "chalk", label: "Мел" },
    { value: "glove", label: "Перчатки" },
    { value: "bridge", label: "Мостик" },
  ],
  masterActionOptions: [
    { value: "", label: "Тип работ" },
    { value: "repair", label: "Ремонт" },
    { value: "maintenance", label: "Обслуживание" },
    { value: "custom", label: "На заказ" },
  ],
};

async function loadAnnouncementDictionaries(): Promise<AnnouncementDictionaries> {
  const response = await fetch("/api/announcements/dictionaries", { method: "GET", cache: "no-store" });
  if (!response.ok) throw new Error("Failed to load dictionaries");
  return (await response.json()) as AnnouncementDictionaries;
}

function getBackendCategory(category: Category): AnnouncementCategoryType | null {
  if (category === "equipment") return "equipment";
  if (category === "coach" || category === "master") return "service";
  return null;
}

function getBackendSubcategory(category: Category, equipmentType: EquipmentType): string | null {
  if (category === "coach") return "coach";
  if (category === "master") return "master";
  if (category !== "equipment") return null;
  switch (equipmentType) {
    case "ball": return "balls";
    case "table": return "tables";
    case "cue": return "cues";
    case "furniture":
    case "accessory": return "accessories";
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

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState<Category>("");
  const [condition, setCondition] = useState<ConditionType>("used");
  const [priceType, setPriceType] = useState<PriceType>("");
  const [price, setPrice] = useState("");
  const [priceMin, setPriceMin] = useState("");
  const [priceMax, setPriceMax] = useState("");
  const [priceHourly, setPriceHourly] = useState("");
  const [city, setCity] = useState("");
  const [phoneCall, setPhoneCall] = useState("");
  const [phoneWhatsApp, setPhoneWhatsApp] = useState("");
  const [isPhoneSynced, setIsPhoneSynced] = useState(false);
  const [experience, setExperience] = useState("");
  const [qualification, setQualification] = useState("");
  const [masterActionType, setMasterActionType] = useState("");
  const [country, setCountry] = useState("");
  const [countryCode, setCountryCode] = useState("");
  const [countries, setCountries] = useState<{ value: string; label: string }[]>([]);
  const [cities, setCities] = useState<{ value: string; label: string }[]>([]);
  const [equipmentType, setEquipmentType] = useState<EquipmentType>("");
  const [ballDiameter, setBallDiameter] = useState("");
  const [ballMaterial, setBallMaterial] = useState("");
  const [ballNumbering, setBallNumbering] = useState("true");

  const [tableSize, setTableSize] = useState("");
  const [tableMaterial, setTableMaterial] = useState("");
  const [tableSlabThickness, setTableSlabThickness] = useState("");
  const [furnitureType, setFurnitureType] = useState("");
  const [cueView, setCueView] = useState("");
  const [cueTrimming, setCueTrimming] = useState("");
  const [cueMaterial, setCueMaterial] = useState("");
  const [cueComposition, setCueComposition] = useState("");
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
  const isTitleValid = title.trim().length > 0;
  const isCategoryValid = category.trim().length > 0;
  const isPriceTypeValid = priceType.trim().length > 0;
  const isDescriptionValid = description.trim().length > 0;
  const isCityValid = city.trim().length > 0;
  const isPhoneCallValid = isValidContactPhone(phoneCall);
  const isPhoneWhatsAppValid = isValidContactPhone(phoneWhatsApp);
  const isPriceValid = priceType === "negotiable" || (
    priceType === "fixed" ? (Number(price) > 0 && Number.isFinite(Number(price))) :
      priceType === "hourly" ? (Number(priceHourly) > 0 && Number.isFinite(Number(priceHourly))) :
        priceType === "range" ? (Number(priceMin) > 0 && Number.isFinite(Number(priceMin)) && Number(priceMax) > 0 && Number.isFinite(Number(priceMax)) && Number(priceMax) >= Number(priceMin)) :
          false
  );
  const isEquipmentTypeValid = !isEquipment || equipmentType.trim().length > 0;
  const isMasterActionValid = !isMaster || masterActionType.trim().length > 0;
  const isConditionValid = !isEquipment || condition.trim().length > 0;

  function getValidationMessage(): string {
    if (!isTitleValid) return "Укажите заголовок объявления.";
    if (!isCategoryValid) return "Выберите категорию объявления.";
    if (!isPriceTypeValid) return "Выберите тип цены.";
    if (!isDescriptionValid) return "Добавьте описание объявления.";
    if (!isCityValid) return "Выберите город.";
    if (!isPhoneCallValid) return "Укажите корректный номер телефона (формат: +7 XXX XXX XX XX).";
    if (!isPriceValid) {
      if (priceType === "fixed") return "Введите корректную фиксированную цену.";
      if (priceType === "hourly") return "Введите корректную почасовую цену.";
      if (priceType === "range") return "Введите корректный диапазон цен (минимальная цена должна быть меньше или равна максимальной).";
      return "Проверьте цену.";
    }
    if (!isEquipmentTypeValid) return "Выберите подкатегорию оборудования.";
    if (!isConditionValid) return "Выберите состояние товара.";
    if (!isMasterActionValid) return "Выберите тип услуги мастера.";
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

  function addPhotoField() {
    setUploadedPhotos((prev) => (prev.length >= PHOTO_LIMIT ? prev : [...prev, ""]));
  }
  function removePhotoField(index: number) {
    setUploadedPhotos((prev) => (prev.length === 0 ? [] : prev.filter((_, idx) => idx !== index)));
  }
  function handleSubmit() {
    setAttemptedSubmit(true);
    setSaveError(null);
    const hasInvalid =
      !isTitleValid ||
      !isCategoryValid ||
      !isPriceTypeValid ||
      !isDescriptionValid ||
      !isCityValid ||
      !isPhoneCallValid ||
      !isPriceValid ||
      !isEquipmentTypeValid ||
      !isConditionValid ||
      !isMasterActionValid;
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

        const characteristics: UpdateAnnouncementRequest["characteristics"] = {
          ...(isCoach || isMaster ? { experience: nonEmpty(experience) } : {}),
          ...(isCoach ? { qualification: nonEmpty(qualification) } : {}),
          ...(isMaster ? { actionType: nonEmpty(masterActionType) } : {}),
          ...(isEquipment && equipmentType === "ball"
            ? {
                ballDiameter: nonEmpty(ballDiameter),
                ballMaterial: nonEmpty(ballMaterial),
                ballNumbering: nonEmpty(ballNumbering),
              }
            : {}),
          ...(isEquipment && equipmentType === "table"
            ? {
                tableSize: nonEmpty(tableSize),
                tableMaterial: nonEmpty(tableMaterial),
                tableSlabThickness: nonEmpty(tableSlabThickness),
              }
            : {}),
          ...(isEquipment && equipmentType === "furniture"
            ? { furnitureType: nonEmpty(furnitureType) }
            : {}),
          ...(isEquipment && equipmentType === "cue"
            ? {
                cueView: nonEmpty(cueView),
                cueTrimming: nonEmpty(cueTrimming),
                cueMaterial: nonEmpty(cueMaterial),
                cueComposition: nonEmpty(cueComposition),
              }
            : {}),
          ...(isEquipment && equipmentType === "accessory"
            ? { accessoryType: nonEmpty(accessoryType) }
            : {}),
        };

        const hasCharacteristics = Object.values(characteristics).some(
          (value) => typeof value === "string" && value.length > 0,
        );

        const payload: UpdateAnnouncementRequest = {
          title: title.trim(),
          description: description.trim(),
          category: backendCategory,
          subcategory: backendSubcategory ?? undefined,
          condition: isEquipment ? condition : "new",
          priceType: backendPriceType,
          currency: "KZT",
          price:
            backendPriceType === "fixed"
              ? Number(price || 0)
              : backendPriceType === "hourly"
                ? Number(priceHourly || 0)
                : 0,
          countryCode: countryCode || undefined,
          city,
          phone: phoneCall,
          whatsAppPhone: phoneWhatsApp.trim() || undefined,
          images: uploadedImageUrls,
          characteristics: hasCharacteristics ? characteristics : undefined,
        };

        await announcementService.update(Number(announcementId), payload);
        showToast({
          variant: "success",
          title: "Объявление обновлено",
          message: "Изменения сохранены.",
        });
        router.push(`/announcement/${announcementId}`);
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
        await announcementService.delete(Number(announcementId));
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
        const data = await announcementService.getById(Number(announcementId));
        if (cancelled) return;
        const characteristics = data.characteristics ?? {};

        // Backend may return category as plain string OR as {category: string} object
        const rawCat = data.category as unknown;
        const categoryCategory: string =
          typeof rawCat === "string"
            ? rawCat
            : rawCat && typeof rawCat === "object" && "category" in (rawCat as object)
              ? String((rawCat as { category: unknown }).category ?? "")
              : "";

        const EQUIPMENT_SUBCATEGORIES = new Set(["balls", "tables", "cues", "accessories", "chalk", "cases", "gloves"]);
        const categorySlug: Category =
          categoryCategory === "equipment" || EQUIPMENT_SUBCATEGORIES.has(data.subcategory)
            ? "equipment"
            : data.subcategory === "coach"
              ? "coach"
              : "master";

        const equipmentTypeMap: Record<string, EquipmentType> = {
          balls: "ball",
          tables: "table",
          cues: "cue",
          accessories: "accessory",
        };
        const equipmentTypeSlug: EquipmentType =
          categorySlug === "equipment"
            ? equipmentTypeMap[data.subcategory] ?? ""
            : "";

        setTitle(String(data.title ?? ""));
        setDescription(String(data.description ?? ""));
        setCategory(categorySlug);
        setCondition((data.condition as ConditionType) ?? "used");
        setPriceType((data.priceType as PriceType) ?? "fixed");
        setPrice(String(data.price ?? ""));
        setCountryCode(String(data.countryCode ?? ""));
        setCity(String(data.city ?? ""));
        setPhoneCall(String(data.phone ?? ""));
        setPhoneWhatsApp(String(data.whatsAppPhone ?? ""));
        setEquipmentType(equipmentTypeSlug);
        setExperience(String(characteristics.experience ?? ""));
        setQualification(String(characteristics.qualification ?? ""));
        setMasterActionType(String(characteristics.actionType ?? ""));
        setBallDiameter(String(characteristics.ballDiameter ?? ""));
        setBallMaterial(String(characteristics.ballMaterial ?? ""));
        setBallNumbering(String(characteristics.ballNumbering ?? "true"));
        setTableSize(String(characteristics.tableSize ?? ""));
        setTableMaterial(String(characteristics.tableMaterial ?? ""));
        setTableSlabThickness(String(characteristics.tableSlabThickness ?? ""));
        setFurnitureType(String(characteristics.furnitureType ?? ""));
        setCueView(String(characteristics.cueView ?? ""));
        setCueTrimming(String(characteristics.cueTrimming ?? ""));
        setCueMaterial(String(characteristics.cueMaterial ?? ""));
        setCueComposition(String(characteristics.cueComposition ?? ""));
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
        <AppSectionBandFresh greenTitle="Лента платформы" title={`Редактировать объявление #${announcementId}`} type="announcement" icon={Megaphone} filters={false} manager={true} />
        <section className="announcement-page_update">
          <div className="announcement-card card-surface announcement-form">
            <h2 className="announcement-card__title announcement-form__title">
              <Save size={18} />
              <span>{`Редактирование объявления #${announcementId}`}</span>
            </h2>
            <p className="announcement-card__text">Поля соответствуют логике категорий и подкатегорий. Значения селектов сейчас заданы как справочники и далее могут подгружаться из БД.</p>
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
                  {priceType === "range" && (
                    <>
                      <Input
                        label="Минимальная цена"
                        type="number"
                        value={priceMin}
                        onChange={setPriceMin}
                        placeholder="Минимальная сумма"
                        leadingIcon={<ArrowDown size={16} />}
                        invalid={attemptedSubmit && !isPriceValid}
                      />
                      <Input
                        label="Максимальная цена"
                        type="number"
                        value={priceMax}
                        onChange={setPriceMax}
                        placeholder="Максимальная сумма"
                        leadingIcon={<ArrowUp size={16} />}
                        invalid={attemptedSubmit && !isPriceValid}
                      />
                    </>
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
                  <SelectDropdown label="Диаметр шаров" value={ballDiameter} options={dict.ballDiameterOptions} onChange={setBallDiameter} ariaLabel="Диаметр шаров" leadingIcon={<CircleDot size={16} />} />
                  <SelectDropdown label="Материал шаров" value={ballMaterial} options={dict.ballMaterialOptions} onChange={setBallMaterial} ariaLabel="Материал шаров" leadingIcon={<Gem size={16} />} />
                  <SelectDropdown label="Нумерация" value={ballNumbering} options={[{ value: "true", label: "С нумерацией" }, { value: "false", label: "Без нумерации" }]} onChange={setBallNumbering} ariaLabel="Нумерация шаров" leadingIcon={<Type size={16} />} />
                </>
              )}

              {isEquipment && equipmentType === "table" && (
                <>
                  <SelectDropdown label="Размер стола" value={tableSize} options={dict.tableSizeOptions} onChange={setTableSize} ariaLabel="Размер стола" leadingIcon={<Ruler size={16} />} />
                  <SelectDropdown label="Материал стола" value={tableMaterial} options={dict.tableMaterialOptions} onChange={setTableMaterial} ariaLabel="Материал стола" leadingIcon={<Factory size={16} />} />
                  <SelectDropdown label="Толщина плиты" value={tableSlabThickness} options={dict.tableSlabOptions} onChange={setTableSlabThickness} ariaLabel="Толщина плиты" leadingIcon={<Sofa size={16} />} />
                </>
              )}

              {isEquipment && equipmentType === "furniture" && (
                <SelectDropdown label="Тип мебели" value={furnitureType} options={dict.furnitureOptions} onChange={setFurnitureType} ariaLabel="Тип мебели" leadingIcon={<Sofa size={16} />} />
              )}

              {isEquipment && equipmentType === "cue" && (
                <>
                  <SelectDropdown label="Вид кия" value={cueView} options={dict.cueViewOptions} onChange={setCueView} ariaLabel="Вид кия" leadingIcon={<Eye size={16} />} />
                  <SelectDropdown label="Отделка кия" value={cueTrimming} options={dict.cueTrimmingOptions} onChange={setCueTrimming} ariaLabel="Отделка кия" leadingIcon={<Palette size={16} />} />
                  <SelectDropdown label="Материал кия" value={cueMaterial} options={dict.cueMaterialOptions} onChange={setCueMaterial} ariaLabel="Материал кия" leadingIcon={<TreePine size={16} />} />
                  <SelectDropdown label="Состав кия" value={cueComposition} options={dict.cueCompositionOptions} onChange={setCueComposition} ariaLabel="Состав кия" leadingIcon={<Layers3 size={16} />} />
                </>
              )}

              {isEquipment && equipmentType === "accessory" && (
                <SelectDropdown label="Тип аксессуара" value={accessoryType} options={dict.accessoryOptions} onChange={setAccessoryType} ariaLabel="Тип аксессуара" leadingIcon={<Package size={16} />} />
              )}
              {isCoach && (
                <SelectDropdown
                  label="Уровень обучения"
                  required
                  value={equipmentType}
                  options={dict.coachSubcategoryOptions}
                  onChange={(value) => setEquipmentType(value as EquipmentType)}
                  ariaLabel="Уровень обучения"
                  leadingIcon={<GraduationCap size={16} />}
                  invalid={attemptedSubmit && !isEquipmentTypeValid}
                />)}
              {isMaster && (
                <SelectDropdown
                  label="Тип работ"
                  required
                  value={equipmentType}
                  options={dict.masterSubcategoryOptions}
                  onChange={(value) => setEquipmentType(value as EquipmentType)}
                  ariaLabel="Тип работ"
                  leadingIcon={<Wrench size={16} />}
                  invalid={attemptedSubmit && !isEquipmentTypeValid}
                />)}
              {isCoach || isMaster ? <Input label="Опыт специалиста" value={experience} onChange={setExperience} placeholder="Например: 7 лет" leadingIcon={<UserCog size={16} />} /> : null}
              {isCoach ? <Input label="Квалификация / звание" value={qualification} onChange={setQualification} placeholder="Например: КМС, сертифицированный тренер" leadingIcon={<Award size={16} />} /> : null}
              {isMaster ? <SelectDropdown label="Тип услуги" required value={masterActionType} options={dict.masterActionOptions} onChange={setMasterActionType} ariaLabel="Тип услуги мастера" leadingIcon={<Wrench size={16} />} invalid={attemptedSubmit && !isMasterActionValid} /> : null}
            </div>
            <div className="announcement-form__group">
              <h3 className="announcement-form__subtitle"><Edit size={16} /><span>Описание</span></h3>
              <label className={`contact-field contact-field--textarea ${attemptedSubmit && !isDescriptionValid ? "contact-field--invalid" : ""}`}>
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
                    onChange={(event) => setDescription(event.target.value)}
                    className={attemptedSubmit && !isDescriptionValid ? "contact-field__control--invalid" : ""}
                    rows={6}
                  />
                </div>
                <div className="contact-field__meta">
                  <small>Минимум 10 символов</small>
                  <small>{description.trim().length}/10</small>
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
              <div className="announcement-form__actions announcement-form__actions--media">
                <PrimaryIconButton text="Добавить фото" icon={Plus} onClick={addPhotoField} disabled={uploadedPhotos.length >= PHOTO_LIMIT} />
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
