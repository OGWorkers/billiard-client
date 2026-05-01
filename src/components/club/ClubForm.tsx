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

    return {
      name: !name.trim(),
      description: !description.trim(),
      country: !country.trim(),
      city: !city.trim(),
      address: !address.trim(),
      latitude:
        !latitude.trim() ||
        !Number.isFinite(latN) ||
        latN < -90 ||
        latN > 90,
      longitude:
        !longitude.trim() ||
        !Number.isFinite(lonN) ||
        lonN < -180 ||
        lonN > 180,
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
  ]);

  const show = submitAttempted;

  function getValidationMessage(): string {
    if (invalid.name) return "Укажите название клуба.";
    if (invalid.description) return "Добавьте описание клуба.";
    if (invalid.country) return "Укажите страну.";
    if (invalid.city) return "Укажите город.";
    if (invalid.address) return "Укажите адрес клуба.";
    if (invalid.latitude) return "Широта должна быть числом от -90 до 90.";
    if (invalid.longitude) return "Долгота должна быть числом от -180 до 180.";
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

    const latN = Number(latitude.replace(",", "."));
    const lonN = Number(longitude.replace(",", "."));
    const tablesN = Number(tablesCount);

    const basePayload = {
      name: name.trim(),
      description: description.trim(),

      country: country.trim(),
      city: city.trim(),
      address: address.trim(),
      latitude: latN,
      longitude: lonN,

      tablesCount: Math.max(1, Math.floor(tablesN)),

      contactPhone: contactPhone.trim(),
    };

    const uploadedClubPhotoUrl = showPhotoUrlField && uploadedPhoto?.trim()
      ? (await uploadService.resolveImageSourcesToUrls("clubs", [uploadedPhoto.trim()]))[0]
      : "";

    await onSubmit({
      ...basePayload,
      ...(showPhotoUrlField ? { photoUrl: uploadedClubPhotoUrl } : {}),
    });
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
            placeholder="Улица, дом"
            invalid={show && invalid.address}
            leadingIcon={<MapPin size={14} />}
          />
        </label>

        <label className="club-form-fresh__field">
          <Input
            label="Широта"
            required
            type="number"
            value={latitude}
            onChange={setLatitude}
            placeholder="55.7558"
            invalid={show && invalid.latitude}
            leadingIcon={<Hash size={14} />}
          />
        </label>

        <label className="club-form-fresh__field">
          <Input
            label="Долгота"
            required
            type="number"
            value={longitude}
            onChange={setLongitude}
            placeholder="37.6173"
            invalid={show && invalid.longitude}
            leadingIcon={<Hash size={14} />}
          />
        </label>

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
