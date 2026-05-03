"use client";

import "@/app/(public)/tournaments/tournaments.css";
import { ReactNode, useEffect, useMemo, useState } from "react";
import PrimaryIconButton from "@/components/button/PrimaryIconButton";
import Input from "@/components/form/InputComponent";
import ComboboxComponent from "@/components/form/ComboboxComponent";
import Image from "next/image";
import type {
  Club,
  CreateClubBranchRequest,
  CreateClubRequest,
  UpdateClubRequest,
} from "@/types/club";
import { formatPhoneNumber, isValidContactPhone } from "@/utils/contactPhone";
import { geoService } from "@/services/geoService";
import { uploadService } from "@/services/uploadService";
import { toApiAssetUrl } from "@/lib/apiAsset";
import {
  Building2,
  Edit,
  Globe,
  Image as ImageIcon,
  MapPin,
  Phone,
  Plus,
  Save,
  Trash2,
  X,
} from "lucide-react";

import "@/styles/forms/ClubFormFresh.css";

export type ClubFormSubmitMeta = {
  /** Филиалы, создаются через POST после успешного создания клуба */
  initialBranches?: CreateClubBranchRequest[];
};

type BranchDraft = {
  key: string;
  city: string;
  address: string;
  contactPhone: string;
};

function newBranchDraft(): BranchDraft {
  const key =
    typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(36).slice(2, 11)}`;
  return { key, city: "", address: "", contactPhone: "" };
}

type ClubFormProps = {
  className?: string;
  /** Данные для режима редактирования; без него — пустая форма (создание). */
  onCancel?: () => void;
  extraAction?: ReactNode;
  submitButtonText: string;
  cancelButtonText?: string;
  showPhotoUrlField?: boolean;
  /** Только при создании клуба: блок дополнительных филиалов (основной адрес — поля выше). */
  allowBranchesOnCreate?: boolean;
  onValidationError?: (message: string) => void;
};

type ClubFormCreateProps = ClubFormProps & {
  initialData?: undefined;
  onSubmit: (payload: CreateClubRequest, meta?: ClubFormSubmitMeta) => Promise<void> | void;
};

type ClubFormUpdateProps = ClubFormProps & {
  initialData: Club | UpdateClubRequest;
  onSubmit: (payload: UpdateClubRequest, meta?: ClubFormSubmitMeta) => Promise<void> | void;
};

type ClubFormAllProps = ClubFormCreateProps | ClubFormUpdateProps;

type FieldInvalid = {
  name: boolean;
  description: boolean;
  country: boolean;
  city: boolean;
  address: boolean;
  latitude: boolean;
  longitude: boolean;
  contactPhone: boolean;
  photoUrl: boolean;
};

function emptyFormState() {
  return {
    name: "",
    description: "",
    country: "",
    countryCode: "",
    city: "",
    address: "",
    latitude: "",
    longitude: "",
    contactPhone: "",
    photoUrl: "",
  };
}

function stateFromInitial(initial: Club | UpdateClubRequest) {
  const withCountryCode = initial as { countryCode?: string };

  return {
    name: initial.name ?? "",
    description: initial.description ?? "",
    country: initial.country ?? "",
    countryCode: withCountryCode.countryCode ?? "",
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
    countryCode: string;
    city: string;
    address: string;
    latitude: string;
    longitude: string;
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
  if (state.country.trim() !== baseline.country.trim()) {
    changes.countryCode = state.countryCode.trim();
  }
  if (state.city.trim() !== baseline.city.trim()) changes.city = state.city.trim();
  if (state.address.trim() !== baseline.address.trim()) changes.address = state.address.trim();

  if (state.contactPhone.trim() !== baseline.contactPhone.trim()) {
    changes.contactPhone = state.contactPhone.trim();
  }

  if (showPhotoUrlField) {
    const next = nextPhotoUrl.trim();
    const prev = baseline.photoUrl?.trim() ?? "";
    if (next !== prev) changes.photoUrl = next || undefined;
  }

  const addrChanged =
    changes.countryCode !== undefined || changes.city !== undefined || changes.address !== undefined;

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
  allowBranchesOnCreate = false,
  onValidationError,
}: ClubFormAllProps) {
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
  const [contactPhone, setContactPhone] = useState(initial.contactPhone);
  const [uploadedPhoto, setUploadedPhoto] = useState<string | null>(initial.photoUrl || null);
  const [submitAttempted, setSubmitAttempted] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [countryCode, setCountryCode] = useState(initial.countryCode);
  const [countries, setCountries] = useState<{ value: string; label: string }[]>([]);
  const [cities, setCities] = useState<{ value: string; label: string }[]>([]);
  const [branchDrafts, setBranchDrafts] = useState<BranchDraft[]>([]);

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

  const effectiveCountryCode = useMemo(() => {
    const selected = countryCode.trim();
    if (selected) return selected;

    const normalizedCountry = country.trim().toLowerCase();
    if (!normalizedCountry || countries.length === 0) return "";

    const matched = countries.find(
      (item) => item.label.trim().toLowerCase() === normalizedCountry,
    );
    return matched?.value ?? "";
  }, [countries, country, countryCode]);

  useEffect(() => {
    if (!effectiveCountryCode) return;

    const loadCities = async () => {
      try {
        const data = await geoService.getCities(effectiveCountryCode);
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
  }, [effectiveCountryCode]);

  /** Города доп. филиалов: те же города страны + произвольное значение строки, если его ещё нет в списке */
  const extraBranchCityItems = useMemo(() => {
    const base = cities.map((c) => ({ ...c }));
    const seen = new Set(base.map((x) => x.value));
    for (const d of branchDrafts) {
      const v = d.city.trim();
      if (v && !seen.has(v)) {
        seen.add(v);
        base.unshift({ value: v, label: v });
      }
    }
    return base;
  }, [cities, branchDrafts]);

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

    const uploadedClubPhotoUrl = showPhotoUrlField && uploadedPhoto?.trim()
      ? (await uploadService.resolveImageSourcesToUrls("clubs", [uploadedPhoto.trim()]))[0]
      : "";

    if (isCreateMode) {
      const latN = normalizeCoordString(latitude);
      const lonN = normalizeCoordString(longitude);
      const selectedCountryCode = effectiveCountryCode.trim();
      if (!selectedCountryCode) {
        const message = "Укажите страну.";
        setValidationError(message);
        onValidationError?.(message);
        return;
      }

      const payload: CreateClubRequest = {
        name: name.trim(),
        description: description.trim(),
        countryCode: selectedCountryCode,
        city: city.trim(),
        address: address.trim(),
        contactPhone: contactPhone.trim(),
        ...(showPhotoUrlField ? { photoUrl: uploadedClubPhotoUrl } : {}),
      };
      if (latN !== null && lonN !== null) {
        payload.latitude = latN;
        payload.longitude = lonN;
      }
      const branchesPayload: CreateClubBranchRequest[] = branchDrafts
        .map((d) => {
          const city = d.city.trim();
          const address = d.address.trim();
          const phone = d.contactPhone.trim();
          const row: CreateClubBranchRequest = { city, address };
          if (phone) row.contactPhone = formatPhoneNumber(phone);
          return row;
        })
        .filter((b) => b.city.length > 0 && b.address.length > 0);

      await onSubmit(
        payload,
        allowBranchesOnCreate ? { initialBranches: branchesPayload } : undefined,
      );
      return;
    }

    if (!baseline) return;

    const isCountryChanged = country.trim() !== baseline.country.trim();
    if (isCountryChanged && !effectiveCountryCode.trim()) {
      const message = "Укажите страну.";
      setValidationError(message);
      onValidationError?.(message);
      return;
    }

    const diff = buildClubUpdateDiff(
      baseline,
      {
        name,
        description,
        country,
        countryCode: effectiveCountryCode,
        city,
        address,
        latitude,
        longitude,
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

    await onSubmit(diff, undefined);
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

        <div className="club-form-fresh__field club-form-fresh__field--full club-form-fresh__main-branch-head">
          <span className="club-form-fresh__block-title">Главный филиал</span>
          <p className="club-form-fresh__coord-hint club-form-fresh__coord-hint--tight">
            {allowBranchesOnCreate && isCreateMode
              ? "Страна, город, адрес и телефон основной площадки — это главный филиал клуба. Ниже можно сразу добавить дополнительные филиалы."
              : "Страна, город, адрес и телефон главного филиала — на странице клуба это же показывается в блоке «Контактная информация»."}
          </p>
        </div>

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

        <label className="club-form-fresh__field">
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

        {isCreateMode && allowBranchesOnCreate ? (
          <div className="club-form-fresh__field club-form-fresh__field--full club-form-fresh__branches">
            <span className="club-form-fresh__branches-title">Дополнительные филиалы</span>
            <p className="club-form-fresh__coord-hint">
              У каждой строки укажите город и адрес. После успешного создания клуба они будут добавлены
              как отдельные филиалы.
            </p>
            {branchDrafts.map((draft) => (
              <div key={draft.key} className="club-form-fresh__branch-row">
                <div className="club-form-fresh__branch-fields">
                  <ComboboxComponent
                    items={extraBranchCityItems}
                    label="Выберите город"
                    value={draft.city}
                    placeholder={
                      effectiveCountryCode ? "Город" : "Сначала выберите страну выше"
                    }
                    disabled={!effectiveCountryCode}
                    emptyText={effectiveCountryCode ? "Не найдено" : "Выберите страну в блоке выше"}
                    getKey={(item) => item.value}
                    getValue={(item) => item.label}
                    onChange={(_, value) =>
                      setBranchDrafts((rows) =>
                        rows.map((r) => (r.key === draft.key ? { ...r, city: value } : r)),
                      )
                    }
                  />
                  <Input
                    label="Адрес"
                    value={draft.address}
                    onChange={(value) =>
                      setBranchDrafts((rows) =>
                        rows.map((r) => (r.key === draft.key ? { ...r, address: value } : r)),
                      )
                    }
                    placeholder="Улица, дом"
                    leadingIcon={<MapPin size={14} />}
                  />
                  <Input
                    label="Телефон филиала"
                    type="tel"
                    value={draft.contactPhone}
                    onChange={(value) =>
                      setBranchDrafts((rows) =>
                        rows.map((r) =>
                          r.key === draft.key
                            ? { ...r, contactPhone: formatPhoneNumber(value) }
                            : r,
                        ),
                      )
                    }
                    placeholder="+7 000 000-00-00"
                    leadingIcon={<Phone size={14} />}
                  />
                </div>
                <button
                  type="button"
                  className="club-form-fresh__branch-remove"
                  onClick={() =>
                    setBranchDrafts((rows) => rows.filter((r) => r.key !== draft.key))
                  }
                  aria-label="Убрать строку филиала"
                >
                  <Trash2 size={18} />
                </button>
              </div>
            ))}
            <button
              type="button"
              className="club-form-fresh__branch-add"
              onClick={() => setBranchDrafts((rows) => [...rows, newBranchDraft()])}
            >
              <Plus size={16} />
              Добавить филиал
            </button>
          </div>
        ) : null}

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
