"use client";

import { useEffect, useMemo, useState } from "react";
import { Calendar, Mail, MapPin, Phone, User } from "lucide-react";
import PrimaryButton from "@/components/button/PrimaryButton";
import type { UserUpdateRequest } from "@/types/user";
import { isValidContactPhone } from "@/utils/contactPhone";
import { isValidEmail } from "@/utils/email";
import "@/styles/ProfileEditorForm.css";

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

function normalizeForm(source: Partial<UserUpdateRequest>): UserUpdateRequest {
  return {
    firstName: source.firstName ?? "",
    lastName: source.lastName ?? "",
    middleName: source.middleName ?? "",
    birthDate: source.birthDate ?? "",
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
  formKey?: string | number;
  submitText: string;
  onSubmit: (form: UserUpdateRequest) => Promise<void> | void;
  externalError?: string | null;
  invalidMessage?: string;
  showCancelButton?: boolean;
  cancelText?: string;
  onCancel?: () => void;
  submitButtonClassName?: string;
};

export default function ProfileEditorForm({
  initialData,
  formKey,
  submitText,
  onSubmit,
  externalError = null,
  invalidMessage = "Заполните все поля корректно.",
  showCancelButton = false,
  cancelText = "Отмена",
  onCancel,
  submitButtonClassName,
}: ProfileEditorFormProps) {
  const [form, setForm] = useState<UserUpdateRequest>(() => normalizeForm(initialData));
  const [attemptedSubmit, setAttemptedSubmit] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [isLoading] = useState(false);

  useEffect(() => {
    setForm(normalizeForm(initialData));
    setAttemptedSubmit(false);
    setValidationError(null);
  }, [formKey, initialData]);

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
      birthDate: (form.birthDate ?? "").trim().length > 0,
      email: isValidEmail(form.email),
      phone: isValidContactPhone(form.phone),
      country: form.country.trim().length > 0,
      city: form.city.trim().length > 0,
      gender: form.gender === "male" || form.gender === "female",
    };
  }, [form]);

  const formValid = useMemo(() => Object.values(fieldOk).every(Boolean), [fieldOk]);

  const handleSubmit = async () => {
    setAttemptedSubmit(true);
    if (!formValid) {
      setValidationError(invalidMessage);
      return;
    }
    setValidationError(null);
    await onSubmit(form);
  };

  const visibleError = externalError ?? validationError;

  return (
    <>
      <div className="profile-editor-form__grid register-card__grid">
        <label className="profile-editor-form__field register-field">
          <span>Имя</span>
          <div className="profile-editor-form__input-wrap register-input-wrap">
            <User size={14} />
            <input
              value={form.firstName}
              onChange={(event) => setField("firstName", event.target.value)}
              placeholder="Введите имя"
              className={attemptedSubmit && !fieldOk.firstName ? "profile-editor-form__control--invalid" : ""}
            />
          </div>
        </label>

        <label className="profile-editor-form__field register-field">
          <span>Фамилия</span>
          <div className="profile-editor-form__input-wrap register-input-wrap">
            <User size={14} />
            <input
              value={form.lastName}
              onChange={(event) => setField("lastName", event.target.value)}
              placeholder="Введите фамилию"
              className={attemptedSubmit && !fieldOk.lastName ? "profile-editor-form__control--invalid" : ""}
            />
          </div>
        </label>

        <label className="profile-editor-form__field register-field">
          <span>Дата рождения</span>
          <div className="profile-editor-form__input-wrap register-input-wrap">
            <Calendar size={14} />
            <input
              type="date"
              value={form.birthDate}
              onChange={(event) => setField("birthDate", event.target.value)}
              className={attemptedSubmit && !fieldOk.birthDate ? "profile-editor-form__control--invalid" : ""}
            />
          </div>
        </label>

        <label className="profile-editor-form__field register-field">
          <span>Отчество (необязательно)</span>
          <div className="profile-editor-form__input-wrap register-input-wrap">
            <User size={14} />
            <input
              value={form.middleName}
              onChange={(event) => setField("middleName", event.target.value)}
              placeholder="Введите отчество"
            />
          </div>
        </label>

        <label className="profile-editor-form__field register-field register-field--full">
          <span>Электронная почта</span>
          <div className="profile-editor-form__input-wrap register-input-wrap">
            <Mail size={14} />
            <input
              type="email"
              value={form.email}
              onChange={(event) => setField("email", event.target.value)}
              placeholder="Введите почту"
              className={attemptedSubmit && !fieldOk.email ? "profile-editor-form__control--invalid" : ""}
            />
          </div>
        </label>

        <label className="profile-editor-form__field register-field">
          <span>Номер телефона</span>
          <div className="profile-editor-form__input-wrap register-input-wrap">
            <Phone size={14} />
            <input
              type="tel"
              value={form.phone}
              onChange={(event) => setField("phone", formatPhoneNumber(event.target.value))}
              placeholder="+7 000 000-00-00"
              className={attemptedSubmit && !fieldOk.phone ? "profile-editor-form__control--invalid" : ""}
            />
          </div>
        </label>

        <label className="profile-editor-form__field register-field">
          <span>Страна</span>
          <div className="profile-editor-form__input-wrap register-input-wrap">
            <MapPin size={14} />
            <input
              value={form.country}
              onChange={(event) => setField("country", event.target.value)}
              placeholder="Введите страну"
              className={attemptedSubmit && !fieldOk.country ? "profile-editor-form__control--invalid" : ""}
            />
          </div>
        </label>

        <label className="profile-editor-form__field register-field">
          <span>Пол</span>
          <select
            value={form.gender}
            onChange={(event) => setField("gender", event.target.value)}
            className={attemptedSubmit && !fieldOk.gender ? "profile-editor-form__control--invalid" : ""}
          >
            <option value="">Выберите</option>
            <option value="male">Мужской</option>
            <option value="female">Женский</option>
          </select>
        </label>

        <label className="profile-editor-form__field register-field">
          <span>Город</span>
          <div className="profile-editor-form__input-wrap register-input-wrap">
            <MapPin size={14} />
            <input
              value={form.city}
              onChange={(event) => setField("city", event.target.value)}
              placeholder="Введите город"
              className={attemptedSubmit && !fieldOk.city ? "profile-editor-form__control--invalid" : ""}
            />
          </div>
        </label>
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
          <PrimaryButton text={cancelText} onClick={onCancel} className="profile-editor-form__button" />
        ) : null}
        <PrimaryButton
          text={submitText}
          onClick={() => void handleSubmit()}
          disabled={isLoading}
          className={["profile-editor-form__button", submitButtonClassName].filter(Boolean).join(" ")}
        />
      </div>
    </>
  );
}
