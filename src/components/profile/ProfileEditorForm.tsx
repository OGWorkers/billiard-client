"use client";

import { useEffect, useMemo, useState } from "react";
import { Mail, MapPin, Phone, Save, User, X } from "lucide-react";
import PrimaryIconButton from "@/components/button/PrimaryIconButton";
import Input from "@/components/form/InputComponent";
import SelectDropdown from "@/components/form/SelectDropdown";
import ComboboxComponent from "@/components/form/ComboboxComponent";
import type { UserUpdateRequest } from "@/types/user";
import { isValidContactPhone } from "@/utils/contactPhone";
import { isValidEmail } from "@/utils/email";
import { geoService } from "@/services/geoService";
import "@/styles/forms/ProfileEditorForm.css";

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

function isOptionalPhotoUrl(value: string): boolean {
  const v = value.trim();
  if (!v) return true;
  try {
    const u = new URL(v);
    return u.protocol === "http:" || u.protocol === "https:";
  } catch {
    return false;
  }
}

const genderOptions = [
  { value: "", label: "Выберите" },
  { value: "male", label: "Мужской" },
  { value: "female", label: "Женский" },
];

function normalizeForm(source: Partial<UserUpdateRequest>): UserUpdateRequest {
  return {
    firstName: source.firstName ?? "",
    lastName: source.lastName ?? "",
    middleName: source.middleName ?? "",
    email: source.email ?? "",
    phone: source.phone ?? "",
    gender: source.gender ?? "",
    country: source.country ?? "",
    city: source.city ?? "",
    // Обязательно передаем, даже если не меняем в этой форме
    photoUrl: source.photoUrl ?? "",
  };
}

type ProfileEditorFormProps = {
  initialData: Partial<UserUpdateRequest>;
  userType: "physical" | "juridical";
  submitText: string;
  onSubmit: (form: UserUpdateRequest) => Promise<void> | void;
  externalError?: string | null;
  invalidMessage?: string;
  showCancelButton?: boolean;
  cancelText?: string;
  onCancel?: () => void;
  submitButtonClassName?: string;
  onValidationError?: (message: string) => void;
};

export default function ProfileEditorForm({
  initialData,
  userType,
  submitText,
  onSubmit,
  externalError = null,
  invalidMessage = "Заполните все поля корректно.",
  showCancelButton = false,
  cancelText = "Отмена",
  onCancel,
  submitButtonClassName,
  onValidationError,
}: ProfileEditorFormProps) {
  const [prevInitialData, setPrevInitialData] = useState(initialData);
  const [form, setForm] = useState<UserUpdateRequest>(() => normalizeForm(initialData));
  const [attemptedSubmit, setAttemptedSubmit] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [isLoading] = useState(false);
  const [countryCode, setCountryCode] = useState("");
  const [countries, setCountries] = useState<{ value: string; label: string }[]>([]);
  const [cities, setCities] = useState<{ value: string; label: string }[]>([]);

  if (initialData !== prevInitialData) {
    setPrevInitialData(initialData);
    setForm(normalizeForm(initialData));
    setAttemptedSubmit(false);
    setValidationError(null);
  }

  useEffect(() => {
    const loadCountries = async () => {
      try {
        const data = await geoService.getCountries();
        const normalized = data.map((country) => ({
          value: country.code,
          label: country.name,
        }));
        setCountries(normalized);

        const currentCountry = normalizeForm(initialData).country.trim().toLowerCase();
        if (!currentCountry) return;

        const matched = normalized.find(
          (country) => country.label.trim().toLowerCase() === currentCountry,
        );
        if (matched) {
          setCountryCode(matched.value);
        }
      } catch (e) {
        console.error("Failed to load countries", e);
      }
    };

    void loadCountries();
  }, [initialData]);

  useEffect(() => {
    if (!countryCode) return;

    const loadCities = async () => {
      try {
        const data = await geoService.getCities(countryCode);
        setCities(data.map(city => ({
          value: city,
          label: city,
        })));
      } catch (e) {
        console.error("Failed to load cities", e);
      }
    };

    void loadCities();
  }, [countryCode]);

  const setField = (field: keyof UserUpdateRequest, value: string) => {
    setForm((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const fieldOk = useMemo(() => {
    return {
      firstName: form.firstName.trim().length > 0,
      lastName: form.lastName.trim().length > 0,
      // Отчество теперь может быть пустым
      middleName: true,
      email: form.email.trim().length === 0 ? true : isValidEmail(form.email),
      phone: isValidContactPhone(form.phone),
      country: form.country.trim().length > 0,
      city: form.city.trim().length > 0,
      gender: form.gender === "male" || form.gender === "female",
      photoUrl: isOptionalPhotoUrl(form.photoUrl ?? ""),
    };
  }, [form]);

  const formValid = useMemo(() => Object.values(fieldOk).every(Boolean), [fieldOk]);

  function getValidationMessage(): string {
    if (!fieldOk.firstName) return "Введите имя.";
    if (!fieldOk.lastName) return "Введите фамилию.";
    if (!fieldOk.phone) return "Введите корректный номер телефона.";
    if (!fieldOk.country) return "Выберите страну.";
    if (!fieldOk.city) return "Выберите город.";
    if (!fieldOk.gender) return "Выберите пол.";
    if (!fieldOk.photoUrl) return "URL фотографии должен начинаться с http:// или https://.";
    return invalidMessage;
  }

  const handleSubmit = async () => {
    setAttemptedSubmit(true);
    if (!formValid) {
      const message = getValidationMessage();
      setValidationError(message);
      onValidationError?.(message);
      return;
    }
    setValidationError(null);
    await onSubmit(form);
  };

  const visibleError = externalError ?? validationError;

  return (
    <>
      <div className="profile-editor-form__grid register-card__grid">
        <div className="profile-editor-form__section-heading profile-editor-form__field--full">
          <h4>Личные данные</h4>
        </div>
        <label className="profile-editor-form__field register-field">
          <Input
            label="Имя"
            required
            value={form.firstName}
            onChange={(value) => setField("firstName", value)}
            placeholder="Введите имя"
            invalid={attemptedSubmit && !fieldOk.firstName}
            leadingIcon={<User size={14} />}
          />
          <span className="error-text"></span>
        </label>

        <label className="profile-editor-form__field register-field">
          <Input
            label="Фамилия"
            required
            value={form.lastName}
            onChange={(value) => setField("lastName", value)}
            placeholder="Введите фамилию"
            invalid={attemptedSubmit && !fieldOk.lastName}
            leadingIcon={<User size={14} />}
          />
          <span className="error-text"></span>
        </label>

        

        <label className="profile-editor-form__field register-field">
          <Input
            label={
              userType === "juridical"
                ? "Отчество"
                : "Отчество (необязательное)"
            }
            required={userType === "juridical"}
            value={form.middleName}
            onChange={(value) => setField("middleName", value)}
            placeholder="Введите отчество"
            leadingIcon={<User size={14} />}
          />
          <span className="error-text"></span>
        </label>

        <label className="profile-editor-form__field register-field"> {/* Новое поле */}
          <Input
            label="Тип аккаунта"
            value={userType === "physical" ? "Физическое лицо" : "Юридическое лицо"}
            readOnly // Делает поле неизменяемым
            leadingIcon={<User size={14} />}
          />
        </label>

        <div className="profile-editor-form__section-heading profile-editor-form__field--full">
          <h4>Контакты</h4>
        </div>

        <label className="profile-editor-form__field profile-editor-form__field--full register-field">
          <Input
            label={
              userType === "juridical"
                ? "Электронная почта"
                : "Электронная почта (необязательная)"
            }
            required={userType === "juridical"}
            type="email"
            value={form.email}
            onChange={(value) => setField("email", value)}
            placeholder="Введите почту"
            invalid={attemptedSubmit && !fieldOk.email}
            leadingIcon={<Mail size={14} />}
          />
          <span className="error-text"></span>
        </label>

        <label className="profile-editor-form__field register-field">
          <Input
            label="Номер телефона"
            required
            type="tel"
            value={form.phone}
            onChange={(value) => setField("phone", formatPhoneNumber(value))}
            placeholder="+7 000 000-00-00"
            invalid={attemptedSubmit && !fieldOk.phone}
            leadingIcon={<Phone size={14} />}
          />
          <span className="error-text"></span>
        </label>

        <div className="profile-editor-form__field register-field">
          <ComboboxComponent
            items={countries}
            label="Страна"
            required={userType !== "juridical"}
            value={form.country}
            placeholder="Страна"
            invalid={attemptedSubmit && !fieldOk.country}
            getKey={(item) => item.value}
            getValue={(item) => item.label}
            onChange={(key, value) => {
              setCountryCode(key);
              setCities([]);
              setForm((prev) => ({
                ...prev,
                country: value,
                city: "",
              }));
            }}
            leadingIcon={<MapPin size={14} />}
          />
          <span className="error-text"></span>
        </div>

        <div className="profile-editor-form__field register-field">
          <SelectDropdown
            label="Пол"
            required={userType !== "juridical"}
            value={form.gender}
            options={genderOptions}
            onChange={(value) => setField("gender", value)}
            ariaLabel="Пол"
            invalid={attemptedSubmit && !fieldOk.gender}
            leadingIcon={<User size={14} />}
          />
          <span className="error-text"></span>
        </div>

        <div className="profile-editor-form__field register-field">
          <ComboboxComponent
            items={cities}
            label="Город"
            required={userType !== "juridical"}
            value={form.city}
            placeholder="Город"
            invalid={attemptedSubmit && !fieldOk.city}
            getKey={(item) => item.value}
            getValue={(item) => item.label}
            onChange={(_, value) => setField("city", value)}
            leadingIcon={<MapPin size={14} />}
          />
          <span className="error-text"></span>
        </div>

        {/* <div className="profile-editor-form__section-heading profile-editor-form__field--full">
          <h4>Данные профиля</h4>
        </div>

        <label className="profile-editor-form__field profile-editor-form__field--full register-field">
          <Input
            label="URL фотографии (необязательно)"
            type="text"
            value={form.photoUrl}
            onChange={(value) => setField("photoUrl", value)}
            placeholder="https://…"
            invalid={attemptedSubmit && !fieldOk.photoUrl}
            leadingIcon={<ImageIcon size={14} />}
          />
          <span className="error-text"></span>
        </label> */}
      </div>

      {visibleError ? (
        <div className="auth-alert auth-alert--error profile-editor-form__alert" role="alert">
          {visibleError}
        </div>
      ) : null}

      <div
        className={[
          "profile-editor-form__actions",
          !showCancelButton ? "profile-editor-form__actions--single" : "",
        ]
          .filter(Boolean)
          .join(" ")}
      >
        {showCancelButton ? (
          <PrimaryIconButton
            text={cancelText}
            onClick={onCancel}
            className="profile-editor-form__button"
            icon={X}
          />
        ) : null}
        <PrimaryIconButton
          text={submitText}
          onClick={() => void handleSubmit()}
          disabled={isLoading}
          className={["profile-editor-form__button", submitButtonClassName].filter(Boolean).join(" ")}
          icon={Save}
        />
      </div>
    </>
  );
}
