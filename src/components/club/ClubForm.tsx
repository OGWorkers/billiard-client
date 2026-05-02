"use client";

import "@/app/(public)/tournaments/tournaments.css";
import { ReactNode, useEffect, useMemo, useState } from "react";
import PrimaryIconButton from "@/components/button/PrimaryIconButton";
import Input from "@/components/form/InputComponent";
import ComboboxComponent from "@/components/form/ComboboxComponent";
import Image from "next/image";
import type { CreateClubRequest, UpdateClubRequest } from "@/types/club";
import { isValidContactPhone } from "@/utils/contactPhone";
import { geoService } from "@/services/geoService";
import { uploadService } from "@/services/uploadService";
import { toApiAssetUrl } from "@/lib/apiAsset";
import { Building2, Edit, Globe, Hash, Image as ImageIcon, MapPin, Phone, Plus, Save, X } from "lucide-react";

import "@/styles/forms/ClubFormFresh.css";

type ClubFormProps = {
  className?: string;
  /** Данные для режима редактирования; без него — пустая форма (создание). */
  initialData?: CreateClubRequest | UpdateClubRequest;
  onSubmit: (payload: CreateClubRequest | UpdateClubRequest) => Promise<void> | void;
  onCancel?: () => void;
  extraAction?: ReactNode;
  submitButtonText: string;
  cancelButtonText?: string;
  showPhotoUrlField?: boolean;
  onValidationError?: (message: string) => void;
};

type FieldInvalid = {
  name: boolean;
  description: boolean;
  country: boolean;
  city: boolean;
  address: boolean;
  latitude: boolean;
  longitude: boolean;
  tablesCount: boolean;
  contactPhone: boolean;
  photoUrl: boolean;
};

function emptyFormState() {
  return {
    name: "",
    description: "",
    country: "",
    city: "",
    address: "",
    latitude: "",
    longitude: "",
    tablesCount: "",
    contactPhone: "",
    photoUrl: "",
  };
}

function formatPhoneNumber(value: string): string {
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

  if (part1) result += ` ${part1}`;
  if (part2) result += ` ${part2}`;
  if (part3) result += `-${part3}`;
  if (part4) result += `-${part4}`;

  return result;
}

function stateFromInitial(initial: CreateClubRequest | UpdateClubRequest) {
  return {
    name: initial.name ?? "",
    description: initial.description ?? "",
    country: initial.country ?? "",
    city: initial.city ?? "",
    address: initial.address ?? "",
    latitude:
      initial.latitude !== undefined && initial.latitude !== null
        ? String(initial.latitude)
        : "",
    longitude:
      initial.longitude !== undefined && initial.longitude !== null
        ? String(initial.longitude)
        : "",
    tablesCount:
      initial.tablesCount !== undefined && initial.tablesCount !== null
        ? String(initial.tablesCount)
        : "",
    contactPhone: initial.contactPhone?.trim() ?? "",
    photoUrl: initial.photoUrl?.trim() ?? "",
  };
}

function normalizeCoordString(s: string): number | null {
  const t = s.trim();
  if (!t) return null;
  const n = Number(t.replace(",", "."));
  return Number.isFinite(n) ? n : null;
}

type FormStringsState = ReturnType<typeof stateFromInitial>;

function buildClubUpdateDiff(
  baseline: FormStringsState,
  state: {
    name: string;
    description: string;
    country: string;
    city: string;
    address: string;
    latitude: string;
    longitude: string;
    tablesCount: string;
    contactPhone: string;
  },
  nextPhotoUrl: string,
  showPhotoUrlField: boolean,
): UpdateClubRequest {
  const changes: UpdateClubRequest = {};

  if (state.name.trim() !== baseline.name.trim()) changes.name = state.name.trim();
  if (state.description.trim() !== baseline.description.trim()) {
    changes.description = state.description.trim();
  }
  if (state.country.trim() !== baseline.country.trim()) changes.country = state.country.trim();
  if (state.city.trim() !== baseline.city.trim()) changes.city = state.city.trim();
  if (state.address.trim() !== baseline.address.trim()) changes.address = state.address.trim();

  const tablesN = Number(state.tablesCount);
  const baseTables =
    baseline.tablesCount.trim() === "" ? NaN : Math.max(1, Math.floor(Number(baseline.tablesCount)));
  const newTables = Math.max(1, Math.floor(tablesN));
  if (newTables !== baseTables) changes.tablesCount = newTables;

  if (state.contactPhone.trim() !== baseline.contactPhone.trim()) {
    changes.contactPhone = state.contactPhone.trim();
  }

  if (showPhotoUrlField) {
    const next = nextPhotoUrl.trim();
    const prev = baseline.photoUrl?.trim() ?? "";
    if (next !== prev) changes.photoUrl = next || undefined;
  }

  const addrChanged =
    changes.country !== undefined || changes.city !== undefined || changes.address !== undefined;

  if (addrChanged) {
    return changes;
  }

  const latN = normalizeCoordString(state.latitude);
  const lonN = normalizeCoordString(state.longitude);
  const baseLat = normalizeCoordString(baseline.latitude);
  const baseLon = normalizeCoordString(baseline.longitude);

  const hasCoords = latN !== null && lonN !== null;
  if (!hasCoords) {
    return changes;
  }

  const coordsChanged =
    baseLat === null || baseLon === null || latN !== baseLat || lonN !== baseLon;
  if (coordsChanged) {
    changes.latitude = latN;
    changes.longitude = lonN;
  }

  return changes;
}

export default function ClubForm({
  className,
  initialData,
  onSubmit,
  onCancel,
  extraAction,
  submitButtonText,
  cancelButtonText = "Отмена",
  showPhotoUrlField = true,
  onValidationError,
}: ClubFormProps) {
  const isCreateMode = !initialData;
  const initial = initialData ? stateFromInitial(initialData) : emptyFormState();
  const baseline = useMemo((): FormStringsState | null => {
    if (!initialData) return null;
    return stateFromInitial(initialData);
  }, [initialData]);

  const [name, setName] = useState(initial.name);
  const [description, setDescription] = useState(initial.description);
  const [country, setCountry] = useState(initial.country);
  const [city, setCity] = useState(initial.city);
  const [address, setAddress] = useState(initial.address);
  const [latitude, setLatitude] = useState(initial.latitude);
  const [longitude, setLongitude] = useState(initial.longitude);
  const [tablesCount, setTablesCount] = useState(initial.tablesCount);
  const [contactPhone, setContactPhone] = useState(initial.contactPhone);
  const [uploadedPhoto, setUploadedPhoto] = useState<string | null>(initial.photoUrl || null);
  const [submitAttempted, setSubmitAttempted] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [countryCode, setCountryCode] = useState("");
  const [countries, setCountries] = useState<{ value: string; label: string }[]>([]);
  const [cities, setCities] = useState<{ value: string; label: string }[]>([]);

  // useEffect(() => {
  //   if (initialData) {
  //     const s = stateFromInitial(initialData);
  //     setName(s.name);
  //     setDescription(s.description);
  //     setCountry(s.country);
  //     setCity(s.city);
  //     setAddress(s.address);
  //     setLatitude(s.latitude);
  //     setLongitude(s.longitude);
  //     setTablesCount(s.tablesCount);
  //     setContactPhone(s.contactPhone);
  //     setPhotoUrl(s.photoUrl);
  //   } else {
  //     const s = emptyFormState();
  //     setName(s.name);
  //     setDescription(s.description);
  //     setCountry(s.country);
  //     setCity(s.city);
  //     setAddress(s.address);
  //     setLatitude(s.latitude);
  //     setLongitude(s.longitude);
  //     setTablesCount(s.tablesCount);
  //     setContactPhone(s.contactPhone);
  //     setPhotoUrl(s.photoUrl);
  //   }
  //   setSubmitAttempted(false);
  //   setValidationError(null);
  // }, [initialData]);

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

  const addressChangedFromBaseline = useMemo(() => {
    if (!baseline) return false;
    return (
      country.trim() !== baseline.country.trim() ||
      city.trim() !== baseline.city.trim() ||
      address.trim() !== baseline.address.trim()
    );
  }, [baseline, country, city, address]);

  const invalid = useMemo((): FieldInvalid => {
    const latN = Number(latitude.replace(",", "."));
    const lonN = Number(longitude.replace(",", "."));
    const tablesN = Number(tablesCount);
    const phone = contactPhone.trim();
    const photo = uploadedPhoto?.trim() || "";

    let photoInvalid = false;
    if (photo) {
      if (photo.startsWith("data:")) {
        photoInvalid = false;
      } else {
        try {
          const parsed = new URL(photo);
          photoInvalid = parsed.protocol !== "http:" && parsed.protocol !== "https:";
        } catch {
          photoInvalid = true;
        }
      }
    }

    const enforceCoordRules = isCreateMode || !addressChangedFromBaseline;
    const latEmpty = !latitude.trim();
    const lonEmpty = !longitude.trim();
    let latitudeInvalid = false;
    let longitudeInvalid = false;

    if (enforceCoordRules) {
      if (latEmpty !== lonEmpty) {
        latitudeInvalid = true;
        longitudeInvalid = true;
      } else if (!latEmpty && !lonEmpty) {
        latitudeInvalid = !Number.isFinite(latN) || latN < -90 || latN > 90;
        longitudeInvalid = !Number.isFinite(lonN) || lonN < -180 || lonN > 180;
      }
    }

    return {
      name: !name.trim(),
      description: !description.trim(),
      country: !country.trim(),
      city: !city.trim(),
      address: !address.trim(),
      latitude: latitudeInvalid,
      longitude: longitudeInvalid,
      tablesCount: tablesCount.trim() === "" || Number.isNaN(tablesN) || tablesN < 1,
      contactPhone: !phone || !isValidContactPhone(phone),
      photoUrl: photoInvalid,
    };
  }, [
    name,
    description,
    country,
    city,
    address,
    latitude,
    longitude,
    tablesCount,
    contactPhone,
    uploadedPhoto,
    isCreateMode,
    addressChangedFromBaseline,
  ]);

  const show = submitAttempted;

  function getValidationMessage(): string {
    if (invalid.name) return "Укажите название клуба.";
    if (invalid.description) return "Добавьте описание клуба.";
    if (invalid.country) return "Укажите страну.";
    if (invalid.city) return "Укажите город.";
    if (invalid.address) return "Укажите адрес клуба.";
    if (invalid.latitude || invalid.longitude) {
      if (!latitude.trim() && !longitude.trim()) return "Укажите обе координаты для ручной точки или оставьте оба поля пустыми для геокодинга по адресу.";
      if (!latitude.trim() || !longitude.trim()) return "Укажите и широту, и долготу, либо очистите оба поля.";
      return "Широта и долгота должны быть числами в допустимых диапазонах.";
    }
    if (invalid.tablesCount) return "Количество столов должно быть больше 0.";
    if (invalid.contactPhone) return "Введите корректный контактный телефон.";
    if (invalid.photoUrl) return "Фото должно быть валидным изображением.";
    return "Проверьте заполнение формы.";
  }

  async function handleSubmit() {
    setSubmitAttempted(true);
    if (Object.values(invalid).some(Boolean)) {
      const message = getValidationMessage();
      setValidationError(message);
      onValidationError?.(message);
      return;
    }
    setValidationError(null);

    const tablesN = Number(tablesCount);
    const uploadedClubPhotoUrl = showPhotoUrlField && uploadedPhoto?.trim()
      ? (await uploadService.resolveImageSourcesToUrls("clubs", [uploadedPhoto.trim()]))[0]
      : "";

    if (isCreateMode) {
      const latN = normalizeCoordString(latitude);
      const lonN = normalizeCoordString(longitude);
      const payload: CreateClubRequest = {
        name: name.trim(),
        description: description.trim(),
        country: country.trim(),
        city: city.trim(),
        address: address.trim(),
        tablesCount: Math.max(1, Math.floor(tablesN)),
        contactPhone: contactPhone.trim(),
        ...(showPhotoUrlField ? { photoUrl: uploadedClubPhotoUrl } : {}),
      };
      if (latN !== null && lonN !== null) {
        payload.latitude = latN;
        payload.longitude = lonN;
      }
      await onSubmit(payload);
      return;
    }

    if (!baseline) return;

    const diff = buildClubUpdateDiff(
      baseline,
      {
        name,
        description,
        country,
        city,
        address,
        latitude,
        longitude,
        tablesCount,
        contactPhone,
      },
      uploadedClubPhotoUrl ?? "",
      showPhotoUrlField,
    );

    if (Object.keys(diff).length === 0) {
      const message = "Нет изменений для сохранения.";
      setValidationError(message);
      onValidationError?.(message);
      return;
    }

    await onSubmit(diff);
  }

  return (
    <div className={["club-form-fresh", className].filter(Boolean).join(" ")}>
      <div className="club-form-fresh__grid">
        <label className="club-form-fresh__field club-form-fresh__field--full">
          <Input
            label="Название клуба"
            required
            value={name}
            onChange={setName}
            placeholder="Например: Night Club"
            invalid={show && invalid.name}
            leadingIcon={<Building2 size={14} />}
          />
        </label>

        <label className="club-form-fresh__field club-form-fresh__field--full">
          <span>
            Описание клуба <span className="club-form-fresh__req">*</span>
          </span>
          <div className="club-form-fresh__textarea-wrap">
            <Edit size={14} />
            <textarea
              value={description}
              placeholder="Краткое описание клуба"
              onChange={(event) => setDescription(event.target.value)}
              className={show && invalid.description ? "club-form-fresh__control--invalid" : ""}
            />
          </div>
        </label>

        <label className="club-form-fresh__field">
          <ComboboxComponent
            items={countries}
            label="Выберите страну"
            required
            value={country}
            placeholder="Страна"
            invalid={show && invalid.country}
            getKey={(item) => item.value}
            getValue={(item) => item.label}
            onChange={(key, value) => {
              setCountryCode(key);
              setCountry(value);
              setCity(""); // Reset city when country changes
            }}
            leadingIcon={<Globe size={14} />}
          />
        </label>

        <label className="club-form-fresh__field">
          <ComboboxComponent
            items={cities}
            label="Выберите город"
            required
            value={city}
            placeholder="Город"
            invalid={show && invalid.city}
            getKey={(item) => item.value}
            getValue={(item) => item.label}
            onChange={(_, value) => setCity(value)}
            leadingIcon={<MapPin size={14} />}
          />
        </label>

        <label className="club-form-fresh__field club-form-fresh__field--full">
          <Input
            label="Адрес"
            required
            value={address}
            onChange={setAddress}
            placeholder="ул. Тверская, д. 1"
            invalid={show && invalid.address}
            leadingIcon={<MapPin size={14} />}
          />
        </label>

        <p className="club-form-fresh__field club-form-fresh__field--full club-form-fresh__coord-hint">
          {addressChangedFromBaseline && !isCreateMode
            ? "Адрес изменён — координаты точки пересчитаются по новому адресу при сохранении."
            : "Координаты на карте подставляет сервер по стране, городу и адресу при сохранении."}
        </p>

        <label className="club-form-fresh__field">
          <Input
            label="Количество столов"
            required
            type="number"
            value={tablesCount}
            onChange={setTablesCount}
            placeholder="Введите количество"
            invalid={show && invalid.tablesCount}
            leadingIcon={<Hash size={14} />}
          />
        </label>

        <label className="club-form-fresh__field">
          <Input
            label="Контактный телефон"
            required
            type="tel"
            value={contactPhone}
            onChange={(value) => setContactPhone(formatPhoneNumber(value))}
            placeholder="+7 000 000-00-00"
            invalid={show && invalid.contactPhone}
            leadingIcon={<Phone size={14} />}
          />
        </label>

        {showPhotoUrlField ? (
          <div className="club-form-fresh__photo-upload club-form-fresh__field--full">
            <div className="club-form-fresh__photo-preview">
              {uploadedPhoto ? (
                <Image
                  src={toApiAssetUrl(uploadedPhoto)}
                  alt="Фото клуба"
                  className="club-form-fresh__photo-img"
                  width={400} // Укажите примерную ширину или используйте fill
                  height={300} // Укажите примерную высоту
                  unoptimized // Обязательно для Base64/Data URL
                  style={{ objectFit: 'cover' }} // Чтобы фото не искажалось в контейнере
                />
              ) : (
                <div className="club-form-fresh__photo-placeholder">
                  <ImageIcon size={24} />
                  <span>Фото клуба</span>
                </div>
              )}
            </div>
            <label className="club-form-fresh__upload-field">
              {uploadedPhoto ? "Заменить фото" : "Выбрать фото"}
              <input
                type="file"
                accept="image/*"
                onChange={(event) => {
                  const file = event.target.files?.[0];
                  if (!file) return;
                  const reader = new FileReader();
                  reader.onload = () => {
                    const result = typeof reader.result === "string" ? reader.result : null;
                    setUploadedPhoto(result);
                  };
                  reader.readAsDataURL(file);
                }}
              />
            </label>
            {uploadedPhoto ? (
              <button
                type="button"
                className="club-form-fresh__remove-photo"
                onClick={() => setUploadedPhoto(null)}
                aria-label="Удалить фото"
              >
                <X size={16} />
              </button>
            ) : null}
          </div>
        ) : null}
      </div>

      {validationError ? (
        <div className="auth-alert auth-alert--error" role="alert">
          {validationError}
        </div>
      ) : null}

      <div className="club-form-fresh__actions">
        {onCancel ? (
          <PrimaryIconButton text={cancelButtonText} onClick={onCancel} icon={X} />
        ) : null}
        {extraAction}
        <PrimaryIconButton
          text={submitButtonText}
          onClick={handleSubmit}
          icon={isCreateMode ? Plus : Save}
        />
      </div>
    </div>
  );
}
