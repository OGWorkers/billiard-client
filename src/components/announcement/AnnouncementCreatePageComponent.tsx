"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import {
  Award,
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
  ShieldCheck,
  Sofa,
  Telescope,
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
import { useToast } from "@/components/toast/ToastProvider";
import { getUserErrorMessage } from "@/utils/userError";
import { isValidContactPhone } from "@/utils/contactPhone";
import { announcementService } from "@/services/announcementService";
import { uploadService } from "@/services/uploadService";
import type { CreateAnnouncementRequest } from "@/types/announcement";
import "@/styles/announcement/common.css";
import "@/styles/announcement/form.css";
import "@/app/(public)/contact/contact.css";

type Category = "equipment" | "coach" | "master" | "";
type PriceType = "fixed" | "negotiable" | "hourly" | "";
type ConditionType = "new" | "used";
type CurrencyType = "KZT" | "USD" | "RUB";
type EquipmentType =
  | "ball" | "table" | "furniture" | "cue" | "accessory"
  | "beginner" | "intermediate" | "advanced" | "professional" // для тренеров
  | "repair" | "maintenance" | "installation" | "consultation" // для мастеров
  | "";
const PHOTO_LIMIT = 5;
const DEFAULT_CURRENCY = "KZT";
const CURRENCY_OPTIONS: SelectOption[] = [
  { value: "KZT", label: "Тенге (KZT)" },
  { value: "USD", label: "Доллар США (USD)", disabled: true },
  { value: "RUB", label: "Российский рубль (RUB)", disabled: true },
];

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

function getBackendCategory(category: Category): "equipment" | "service" | null {
  if (category === "equipment") return "equipment";
  if (category === "coach" || category === "master") return "service";
  return null;
}

function getBackendSubcategory(
  category: Category,
  equipmentType: EquipmentType,
): string | null {
  if (category === "coach") return "coach";
  if (category === "master") return "master";

  if (category !== "equipment") return null;

  switch (equipmentType) {
    case "ball":
      return "balls";
    case "table":
      return "tables";
    case "cue":
      return "cues";
    case "furniture":
    case "accessory":
      return "accessories";
    default:
      return null;
  }
}

function getBackendPriceType(priceType: PriceType): "fixed" | "negotiable" | "hourly" | null {
  if (priceType === "fixed" || priceType === "negotiable" || priceType === "hourly") {
    return priceType;
  }

  return null;
}

function nonEmpty(value: string): string | undefined {
  const normalized = value.trim();
  return normalized.length > 0 ? normalized : undefined;
}

export default function AnnouncementCreatePageComponent() {
  const router = useRouter();
  const { showToast } = useToast();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState<Category>("");
  const [condition, setCondition] = useState<ConditionType>("used");
  const [currency, setCurrency] = useState<CurrencyType>(DEFAULT_CURRENCY);
  const [priceType, setPriceType] = useState<PriceType>("");
  const [price, setPrice] = useState("");
  const [priceHourly, setPriceHourly] = useState("");
  const [country, setCountry] = useState("");
  const [city, setCity] = useState("");
  const [phoneCall, setPhoneCall] = useState("");
  const [phoneWhatsApp, setPhoneWhatsApp] = useState("");
  const [isPhoneSynced, setIsPhoneSynced] = useState(false);
  const [experience, setExperience] = useState("");
  const [qualification, setQualification] = useState("");
  const [masterActionType, setMasterActionType] = useState("");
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

  const dict = dictionaries ?? EMPTY_DICTIONARIES;
  const isEquipment = category === "equipment";
  const isCoach = category === "coach";
  const isMaster = category === "master";
  const photoCountLabel = useMemo(() => `${uploadedPhotos.filter((photo) => photo.trim().length > 0).length}/${PHOTO_LIMIT}`, [uploadedPhotos]);
  const isTitleValid = title.trim().length > 0;
  const isCategoryValid = category.trim().length > 0;
  const isCurrencyValid = priceType === "negotiable" || currency.trim().length > 0;
  const isPriceTypeValid = priceType.trim().length > 0;
  const isDescriptionValid = description.trim().length > 0;
  const isCountryValid = country.trim().length > 0;
  const isCityValid = city.trim().length > 0;
  const isPhoneCallValid = isValidContactPhone(phoneCall);
  const isPhoneWhatsAppValid =
    phoneWhatsApp.trim().length === 0 || isValidContactPhone(phoneWhatsApp);
  const backendPriceType = getBackendPriceType(priceType);
  const backendCategory = getBackendCategory(category);
  const backendSubcategory = getBackendSubcategory(category, equipmentType);
  const isBackendPriceTypeValid = backendPriceType !== null;
  const isBackendSubcategoryValid =
    category === "" || category === "coach" || category === "master"
      ? true
      : backendSubcategory !== null;
  const isPriceValid = priceType === "negotiable" || (
    priceType === "fixed" ? (Number(price) > 0 && Number.isFinite(Number(price))) :
      priceType === "hourly" ? (Number(priceHourly) > 0 && Number.isFinite(Number(priceHourly))) :
        false
  );
  const isEquipmentTypeValid = !isEquipment || equipmentType.trim().length > 0;
  const isMasterActionValid = !isMaster || masterActionType.trim().length > 0;
  const isConditionValid = !isEquipment || condition.trim().length > 0;

  function getValidationMessage(): string {
    if (!isTitleValid) return "Укажите заголовок объявления.";
    if (!isCategoryValid) return "Выберите категорию объявления.";
    if (!isCurrencyValid) return "Выберите валюту.";
    if (!isPriceTypeValid) return "Выберите тип цены.";
    if (!isDescriptionValid) return "Добавьте описание объявления.";
    if (!isCountryValid) return "Выберите страну.";
    if (!isCityValid) return "Выберите город.";
    if (!isPhoneCallValid) return "Укажите корректный номер телефона (формат: +7 XXX XXX XX XX).";
    if (!isPhoneWhatsAppValid) return "Укажите корректный номер WhatsApp или оставьте поле пустым.";
    if (!isPriceValid) {
      if (priceType === "fixed") return "Введите корректную фиксированную цену.";
      if (priceType === "hourly") return "Введите корректную почасовую цену.";
      return "Проверьте цену.";
    }
    if (!isEquipmentTypeValid) return "Выберите подкатегорию оборудования.";
    if (!isBackendSubcategoryValid) return "Выбранная подкатегория пока не поддерживается текущим API.";
    if (!isConditionValid) return "Выберите состояние товара.";
    return "Проверьте заполнение формы.";
  }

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

  const formatPhoneNumber = (value: string): string => {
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
    if (isPhoneSynced && formatted !== phoneCall) {
      setIsPhoneSynced(false);
    }
  }

  function handlePhoneSyncChange(checked: boolean) {
    setIsPhoneSynced(checked);
    if (checked) {
      setPhoneWhatsApp(phoneCall);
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
      !isCurrencyValid ||
      !isPriceTypeValid ||
      !isBackendPriceTypeValid ||
      !isDescriptionValid ||
      !isCountryValid ||
      !isCityValid ||
      !isPhoneCallValid ||
      !isPhoneWhatsAppValid ||
      !isPriceValid ||
      !isEquipmentTypeValid ||
      !isBackendSubcategoryValid ||
      !isConditionValid;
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

    if (!backendCategory || !backendSubcategory || !backendPriceType) {
      const message = "Не удалось подготовить объявление для отправки. Проверьте выбранные значения.";
      setSaveError(message);
      showToast({
        variant: "error",
        title: "Ошибка подготовки объявления",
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

        const characteristics: CreateAnnouncementRequest["characteristics"] = {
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

        const payload: CreateAnnouncementRequest = {
          title: title.trim(),
          description: description.trim(),
          category: backendCategory,
          subcategory: backendSubcategory,
          condition: isEquipment ? condition : "new",
          priceType: backendPriceType,
          currency: backendPriceType === "negotiable" ? DEFAULT_CURRENCY : currency,
          price:
            backendPriceType === "fixed"
              ? Number(price || 0)
              : backendPriceType === "hourly"
                ? Number(priceHourly || 0)
                : 1,
          countryCode,
          city,
          phone: phoneCall,
          whatsAppPhone: phoneWhatsApp.trim() || undefined,
          images: uploadedImageUrls,
          characteristics: hasCharacteristics ? characteristics : undefined,
        };

        await announcementService.create(payload);
        showToast({
          variant: "success",
          title: "Объявление создано",
          message: "Объявление успешно опубликовано.",
        });
        router.push("/announcement");
      } catch (error) {
        const message = getUserErrorMessage(
          error,
          "Не удалось создать объявление. Проверьте заполненные поля.",
        );
        setSaveError(message);
        showToast({
          variant: "error",
          title: "Ошибка создания объявления",
          message,
        });
      }
    })();
  }

  return (
    <main className="page-shell">
      <div className="page-shell__wrap max-w w-full">
        <AppSectionBandFresh greenTitle="Лента платформы" title="Создать объявление" type="announcement" icon={Megaphone} filters={false} manager={true} />
        <section className="announcement-page_update">
          <div className="announcement-card card-surface announcement-form">
            <h2 className="announcement-card__title announcement-form__title">
              <Plus size={18} />
              <span>Создание объявления</span>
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
                  type="tel"
                  value={phoneWhatsApp}
                  onChange={handlePhoneWhatsAppChange}
                  placeholder="+7 700 000 00 00"
                  leadingIcon={<Phone size={16} />}
                  invalid={attemptedSubmit && phoneWhatsApp.trim().length > 0 && !isPhoneWhatsAppValid}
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
                />
              )}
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
                />
              )}
              {isCoach || isMaster ? <Input label="Опыт специалиста" value={experience} onChange={setExperience} placeholder="Например: 7 лет" leadingIcon={<UserCog size={16} />} /> : null}
              {isCoach ? <Input label="Квалификация / звание" value={qualification} onChange={setQualification} placeholder="Например: КМС, сертифицированный тренер" leadingIcon={<Award size={16} />} /> : null}
              {isMaster ? <SelectDropdown label="Тип услуги" value={masterActionType} options={dict.masterActionOptions} onChange={setMasterActionType} ariaLabel="Тип услуги мастера" leadingIcon={<Wrench size={16} />} /> : null}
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
                          src={photoDataUrl}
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
            <div className="announcement-form__system">
              <p className="announcement-form__system-item">Служебные поля `id`, `created_at`, `updated_at`, `listing_id`, `user_id` формируются на backend.</p>
            </div>
            {saveError ? (
              <div className="auth-alert auth-alert--error" role="alert">
                {saveError}
              </div>
            ) : null}
            <div className="announcement-form__actions announcement-form__actions--submit">
              <PrimaryIconButton text="Отмена" icon={X} onClick={() => router.push("/announcement")} />
              <PrimaryIconButton text="Создать объявление" icon={Plus} onClick={handleSubmit} />
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
