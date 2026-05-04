"use client";

import { useCallback, useEffect, useMemo, useState, type ChangeEvent, type DragEvent } from "react";
import { useParams, useRouter } from "next/navigation";
import type { BreadcrumbItem } from "@/components/layout/AppBreadcrumbs";
import { useToast } from "@/components/toast/ToastProvider";
import { useRequireAuth } from "@/hooks/useRequireAuth";
import { announcementService } from "@/services/announcementService";
import { geoService } from "@/services/geoService";
import { uploadService } from "@/services/uploadService";
import { getUserErrorMessage } from "@/utils/userError";
import {
  type AnnouncementCreateCurrency,
  type AnnouncementCreateCategory,
  type AnnouncementCreateCondition,
  type AnnouncementCreateEquipmentType,
  type AnnouncementCreateFormSnapshot,
  type AnnouncementCreatePriceType,
  type AnnouncementDictionaries,
  PHOTO_LIMIT,
  DESCRIPTION_MAX_LENGTH,
  EMPTY_DICTIONARIES,
  loadAnnouncementDictionaries,
  formatPhoneNumber,
} from "@/utils/announcementCreateForm";
import {
  bootstrapAnnouncementEditorFromApi,
  buildUpdateAnnouncementRequest,
  computeAnnouncementUpdateValidation,
  getAnnouncementUpdateValidationMessage,
  isAnnouncementUpdateFormComplete,
} from "@/utils/announcementUpdateForm";

export type GeoComboItem = { value: string; label: string };

export function useAnnouncementUpdateForm() {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const announcementId = params.id ?? "";
  const { showToast } = useToast();
  const { user, initialized, isAuthorized } = useRequireAuth();

  const [editorNumericId, setEditorNumericId] = useState<number | null>(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState<AnnouncementCreateCategory>("");
  const [condition, setCondition] = useState<AnnouncementCreateCondition>("used");
  const [currency, setCurrency] = useState<AnnouncementCreateCurrency>("KZT");
  const [priceType, setPriceType] = useState<AnnouncementCreatePriceType>("");
  const [price, setPrice] = useState("");
  const [priceHourly, setPriceHourly] = useState("");
  const [country, setCountry] = useState("");
  const [city, setCity] = useState("");
  const [phoneCall, setPhoneCall] = useState("");
  const [phoneWhatsApp, setPhoneWhatsApp] = useState("");
  const [isPhoneSynced, setIsPhoneSynced] = useState(false);
  const [experience, setExperience] = useState("");
  const [studentSkillLevel, setStudentSkillLevel] = useState("");
  const [qualification, setQualification] = useState("");
  const [countryCode, setCountryCode] = useState("");
  const [countries, setCountries] = useState<GeoComboItem[]>([]);
  const [cities, setCities] = useState<GeoComboItem[]>([]);
  const [equipmentType, setEquipmentType] = useState<AnnouncementCreateEquipmentType>("");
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
  const [dictionariesStatus, setDictionariesStatus] = useState<"loading" | "ready" | "error">("loading");
  const [attemptedSubmit, setAttemptedSubmit] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [announcementStatus, setAnnouncementStatus] = useState<"idle" | "loading" | "error" | "ready">("loading");
  const [announcementLoadError, setAnnouncementLoadError] = useState<string | null>(null);
  const [countriesLoad, setCountriesLoad] = useState<"idle" | "loading" | "error" | "ready">("loading");
  const [countriesError, setCountriesError] = useState<string | null>(null);
  const [citiesLoad, setCitiesLoad] = useState<"idle" | "loading" | "error" | "ready">("idle");
  const [citiesError, setCitiesError] = useState<string | null>(null);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  function applySnapshot(s: AnnouncementCreateFormSnapshot) {
    setTitle(s.title);
    setDescription(s.description);
    setCategory(s.category);
    setCondition(s.condition);
    setCurrency(s.currency);
    setPriceType(s.priceType);
    setPrice(s.price);
    setPriceHourly(s.priceHourly);
    setCountryCode(s.countryCode);
    setCountry(s.country);
    setCity(s.city);
    setPhoneCall(s.phoneCall);
    setPhoneWhatsApp(s.phoneWhatsApp);
    setIsPhoneSynced(s.isPhoneSynced);
    setExperience(s.experience);
    setStudentSkillLevel(s.studentSkillLevel);
    setQualification(s.qualification);
    setEquipmentType(s.equipmentType);
    setBallDiameter(s.ballDiameter);
    setBallMaterial(s.ballMaterial);
    setBallNumbering(s.ballNumbering);
    setCueBallColor(s.cueBallColor);
    setTableSize(s.tableSize);
    setTableMaterial(s.tableMaterial);
    setTableSlabThickness(s.tableSlabThickness);
    setTableFurnitureType(s.tableFurnitureType);
    setTableManufacturer(s.tableManufacturer);
    setFurnitureKind(s.furnitureKind);
    setCueCut(s.cueCut);
    setCueMaterial(s.cueMaterial);
    setCueComposition(s.cueComposition);
    setCueManufacturer(s.cueManufacturer);
    setAccessoryType(s.accessoryType);
  }

  useEffect(() => {
    let cancelled = false;
    async function bootstrapDictionaries() {
      setDictionariesStatus("loading");
      try {
        const data = await loadAnnouncementDictionaries();
        if (!cancelled) {
          setDictionaries(data);
          setDictionariesStatus("ready");
        }
      } catch {
        if (!cancelled) {
          setDictionaries(EMPTY_DICTIONARIES);
          setDictionariesStatus("error");
        }
      }
    }
    void bootstrapDictionaries();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    async function loadCountries() {
      setCountriesLoad("loading");
      setCountriesError(null);
      try {
        const data = await geoService.getCountries();
        if (cancelled) return;
        setCountries(data.map((c) => ({ value: c.code, label: c.name })));
        setCountriesLoad("ready");
      } catch {
        if (!cancelled) {
          setCountries([]);
          setCountriesError("Не удалось загрузить список стран.");
          setCountriesLoad("error");
        }
      }
    }
    void loadCountries();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!countryCode) {
      setCities([]);
      setCitiesLoad("idle");
      setCitiesError(null);
      return;
    }
    let cancelled = false;
    async function loadCities() {
      setCitiesLoad("loading");
      setCitiesError(null);
      try {
        const data = await geoService.getCities(countryCode);
        if (cancelled) return;
        setCities(data.map((name) => ({ value: name, label: name })));
        setCitiesLoad("ready");
      } catch {
        if (!cancelled) {
          setCities([]);
          setCitiesError("Не удалось загрузить города. Попробуйте выбрать страну снова.");
          setCitiesLoad("error");
        }
      }
    }
    void loadCities();
    return () => {
      cancelled = true;
    };
  }, [countryCode]);

  useEffect(() => {
    if (!countryCode || countries.length === 0) return;
    const found = countries.find((c) => c.value === countryCode);
    if (found) setCountry(found.label);
  }, [countryCode, countries]);

  useEffect(() => {
    if (!initialized) return;
    if (user?.type === "physical") {
      router.replace("/announcement");
    }
  }, [initialized, router, user?.type]);

  useEffect(() => {
    if (!announcementId.trim()) return;
    let cancelled = false;
    async function load() {
      setAnnouncementStatus("loading");
      setAnnouncementLoadError(null);
      try {
        const data = await announcementService.getById(announcementId.trim());
        if (cancelled) return;
        const boot = bootstrapAnnouncementEditorFromApi(data);
        setEditorNumericId(boot.editorNumericId);
        applySnapshot(boot.snapshot);
        setUploadedPhotos(boot.uploadedPhotos);
        setAnnouncementStatus("ready");
      } catch {
        if (!cancelled) {
          setAnnouncementStatus("error");
          setAnnouncementLoadError("Не удалось загрузить объявление. Проверьте ссылку или попробуйте позже.");
        }
      }
    }
    void load();
    return () => {
      cancelled = true;
    };
  }, [announcementId]);

  const dict = dictionaries ?? EMPTY_DICTIONARIES;
  const isEquipment = category === "equipment";
  const isCoach = category === "coach";
  const isMaster = category === "master";

  const formSnapshot: AnnouncementCreateFormSnapshot = useMemo(
    () => ({
      title,
      description,
      category,
      condition,
      currency,
      priceType,
      price,
      priceHourly,
      countryCode,
      country,
      city,
      phoneCall,
      phoneWhatsApp,
      isPhoneSynced,
      experience,
      studentSkillLevel,
      qualification,
      equipmentType,
      ballDiameter,
      ballMaterial,
      ballNumbering,
      cueBallColor,
      tableSize,
      tableMaterial,
      tableSlabThickness,
      tableFurnitureType,
      tableManufacturer,
      furnitureKind,
      cueCut,
      cueMaterial,
      cueComposition,
      cueManufacturer,
      accessoryType,
    }),
    [
      title,
      description,
      category,
      condition,
      currency,
      priceType,
      price,
      priceHourly,
      countryCode,
      country,
      city,
      phoneCall,
      phoneWhatsApp,
      isPhoneSynced,
      experience,
      studentSkillLevel,
      qualification,
      equipmentType,
      ballDiameter,
      ballMaterial,
      ballNumbering,
      cueBallColor,
      tableSize,
      tableMaterial,
      tableSlabThickness,
      tableFurnitureType,
      tableManufacturer,
      furnitureKind,
      cueCut,
      cueMaterial,
      cueComposition,
      cueManufacturer,
      accessoryType,
    ],
  );

  const validation = useMemo(() => computeAnnouncementUpdateValidation(formSnapshot), [formSnapshot]);

  const photoCountLabel = useMemo(
    () => `${uploadedPhotos.filter((p) => p.trim().length > 0).length}/${PHOTO_LIMIT}`,
    [uploadedPhotos],
  );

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

  const updatePhoto = useCallback((index: number, dataUrl: string) => {
    setUploadedPhotos((prev) => prev.map((item, idx) => (idx === index ? dataUrl : item)));
  }, []);

  const addMultiplePhotos = useCallback(
    (files: FileList) => {
      const remainingSlots = PHOTO_LIMIT - uploadedPhotos.length;
      const filesToProcess = Math.min(files.length, remainingSlots);
      for (let i = 0; i < filesToProcess; i++) {
        const file = files[i];
        if (!file.type.startsWith("image/")) continue;
        const reader = new FileReader();
        reader.onload = () => {
          const result = typeof reader.result === "string" ? reader.result : null;
          if (!result) return;
          setUploadedPhotos((prev) => {
            const updated = [...prev];
            const emptyIndex = updated.findIndex((photo) => photo === "");
            if (emptyIndex !== -1) {
              updated[emptyIndex] = result;
            } else if (updated.length < PHOTO_LIMIT) {
              updated.push(result);
            }
            return updated;
          });
        };
        reader.readAsDataURL(file);
      }
    },
    [uploadedPhotos.length],
  );

  const handleDragOver = useCallback((e: DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback(
    (e: DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      if (e.dataTransfer.files.length > 0) addMultiplePhotos(e.dataTransfer.files);
    },
    [addMultiplePhotos],
  );

  const handleMultipleFileSelect = useCallback(
    (e: ChangeEvent<HTMLInputElement>) => {
      const files = e.target.files;
      if (files && files.length > 0) addMultiplePhotos(files);
    },
    [addMultiplePhotos],
  );

  const handlePhoneCallChange = useCallback(
    (value: string) => {
      const formatted = formatPhoneNumber(value);
      setPhoneCall(formatted);
      if (isPhoneSynced) setPhoneWhatsApp(formatted);
    },
    [isPhoneSynced],
  );

  const handlePhoneWhatsAppChange = useCallback(
    (value: string) => {
      const formatted = formatPhoneNumber(value);
      setPhoneWhatsApp(formatted);
      if (isPhoneSynced) setPhoneCall(formatted);
    },
    [isPhoneSynced],
  );

  const handlePhoneSyncChange = useCallback(
    (checked: boolean) => {
      setIsPhoneSynced(checked);
      if (checked && phoneCall) setPhoneWhatsApp(phoneCall);
    },
    [phoneCall],
  );

  const handlePhoneSyncInputChange = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => {
      handlePhoneSyncChange(event.target.checked);
    },
    [handlePhoneSyncChange],
  );

  const removePhotoField = useCallback((index: number) => {
    setUploadedPhotos((prev) => (prev.length === 0 ? [] : prev.filter((_, idx) => idx !== index)));
  }, []);

  const handleDescriptionChange = useCallback((event: ChangeEvent<HTMLTextAreaElement>) => {
    setDescription(event.target.value.slice(0, DESCRIPTION_MAX_LENGTH));
  }, []);

  const goToDetail = useCallback(() => {
    router.push(`/announcement/${announcementId}`);
  }, [router, announcementId]);

  const handleCountryComboboxChange = useCallback((key: string, value: string) => {
    setCountryCode(key);
    setCountry(value);
    setCity("");
  }, []);

  const handleCityComboboxChange = useCallback((_key: string, value: string) => {
    setCity(value);
  }, []);

  const handlePriceTypeSelect = useCallback((value: string) => {
    setPriceType(value as AnnouncementCreatePriceType);
  }, []);

  const handleCurrencySelect = useCallback((value: string) => {
    setCurrency(value as AnnouncementCreateCurrency);
  }, []);

  const handleCategorySelect = useCallback((value: string) => {
    setCategory(value as AnnouncementCreateCategory);
  }, []);

  const handleConditionSelect = useCallback((value: string) => {
    setCondition(value as AnnouncementCreateCondition);
  }, []);

  const handleEquipmentTypeSelect = useCallback((value: string) => {
    setEquipmentType(value as AnnouncementCreateEquipmentType);
  }, []);

  const handleSubmit = useCallback(() => {
    setAttemptedSubmit(true);
    setSaveError(null);

    if (!isAnnouncementUpdateFormComplete(validation)) {
      const message = getAnnouncementUpdateValidationMessage(formSnapshot, validation);
      setSaveError(message);
      showToast({ variant: "error", title: "Проверьте форму объявления", message });
      return;
    }

    const patchId = editorNumericId;
    if (patchId == null || !Number.isFinite(patchId)) {
      const message = "Не удалось определить id объявления для сохранения.";
      setSaveError(message);
      showToast({ variant: "error", title: "Ошибка сохранения", message });
      return;
    }

    setIsSaving(true);
    void (async () => {
      try {
        const uploadedImageUrls = await uploadService.resolveImageSourcesToUrls("announcements", uploadedPhotos);
        const built = buildUpdateAnnouncementRequest(formSnapshot, uploadedImageUrls);
        if ("error" in built) {
          setSaveError(built.error);
          showToast({ variant: "error", title: "Ошибка подготовки данных", message: built.error });
          return;
        }
        await announcementService.update(patchId, built);
        showToast({ variant: "success", title: "Объявление обновлено", message: "Изменения сохранены." });
        router.push(`/announcement/${patchId}`);
      } catch (error) {
        const message = getUserErrorMessage(error, "Не удалось обновить объявление. Проверьте заполненные поля.");
        setSaveError(message);
        showToast({ variant: "error", title: "Ошибка обновления объявления", message });
      } finally {
        setIsSaving(false);
      }
    })();
  }, [editorNumericId, formSnapshot, uploadedPhotos, validation, showToast, router]);

  const handleDeleteClick = useCallback(() => setIsDeleteDialogOpen(true), []);

  const handleDeleteCancel = useCallback(() => setIsDeleteDialogOpen(false), []);

  const handleDeleteConfirm = useCallback(() => {
    if (isDeleting) return;
    setIsDeleting(true);
    void (async () => {
      try {
        const delId = editorNumericId;
        if (delId == null || !Number.isFinite(delId)) {
          throw new Error("Не удалось определить id объявления для удаления.");
        }
        await announcementService.delete(delId);
        showToast({ variant: "success", title: "Объявление удалено", message: "Объявление успешно удалено." });
        setIsDeleteDialogOpen(false);
        router.push("/announcement");
      } catch (error) {
        const message = getUserErrorMessage(error, "Не удалось удалить объявление.");
        setSaveError(message);
        showToast({ variant: "error", title: "Ошибка удаления объявления", message });
      } finally {
        setIsDeleting(false);
      }
    })();
  }, [editorNumericId, isDeleting, showToast, router]);

  const showCitiesEmpty =
    Boolean(countryCode) && citiesLoad === "ready" && cities.length === 0 && !citiesError;

  return {
    announcementId,
    editorNumericId,
    dict,
    isEquipment,
    isCoach,
    isMaster,
    title,
    setTitle,
    description,
    handleDescriptionChange,
    category,
    condition,
    currency,
    priceType,
    price,
    setPrice,
    priceHourly,
    setPriceHourly,
    country,
    city,
    phoneCall,
    phoneWhatsApp,
    isPhoneSynced,
    experience,
    setExperience,
    studentSkillLevel,
    setStudentSkillLevel,
    qualification,
    setQualification,
    countryCode,
    countries,
    cities,
    equipmentType,
    ballDiameter,
    setBallDiameter,
    ballMaterial,
    setBallMaterial,
    ballNumbering,
    setBallNumbering,
    cueBallColor,
    setCueBallColor,
    tableSize,
    setTableSize,
    tableMaterial,
    setTableMaterial,
    tableSlabThickness,
    setTableSlabThickness,
    tableFurnitureType,
    setTableFurnitureType,
    tableManufacturer,
    setTableManufacturer,
    furnitureKind,
    setFurnitureKind,
    cueCut,
    setCueCut,
    cueMaterial,
    setCueMaterial,
    cueComposition,
    setCueComposition,
    cueManufacturer,
    setCueManufacturer,
    accessoryType,
    setAccessoryType,
    uploadedPhotos,
    isDragging,
    attemptedSubmit,
    saveError,
    isSaving,
    validation,
    photoCountLabel,
    updatePhoto,
    handleDragOver,
    handleDragLeave,
    handleDrop,
    handleMultipleFileSelect,
    handlePhoneCallChange,
    handlePhoneWhatsAppChange,
    handlePhoneSyncInputChange,
    removePhotoField,
    handleSubmit,
    handleCountryComboboxChange,
    handleCityComboboxChange,
    handlePriceTypeSelect,
    handleCurrencySelect,
    handleCategorySelect,
    handleConditionSelect,
    handleEquipmentTypeSelect,
    dictionariesStatus,
    countriesLoad,
    countriesError,
    citiesLoad,
    citiesError,
    showCitiesEmpty,
    announcementEditBreadcrumbs,
    announcementStatus,
    announcementLoadError,
    goToDetail,
    handleDeleteClick,
    handleDeleteCancel,
    handleDeleteConfirm,
    isDeleteDialogOpen,
    isDeleting,
    user,
    initialized,
    isAuthorized,
    dropZoneClassName: `announcement-form__drop-zone${isDragging ? " announcement-form__drop-zone--dragging" : ""}`,
  };
}
