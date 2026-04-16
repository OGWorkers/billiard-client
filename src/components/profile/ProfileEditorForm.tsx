"use client";

import { useEffect, useMemo, useState } from "react";
import Input from "@/components/InputComponent";
import SelectDropdown, { type SelectOption } from "@/components/SelectDropdown";
import PrimaryButton from "@/components/button/PrimaryButton";
import type { UserUpdateRequest } from "@/types/user";
import { isValidContactPhone } from "@/utils/contactPhone";
import { isValidEmail } from "@/utils/email";
import "@/styles/ProfileEditorForm.css";

const GENDER_OPTIONS: SelectOption[] = [
  { value: "", label: "Выберите пол" },
  { value: "male", label: "Мужской" },
  { value: "female", label: "Женский" },
];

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
      <div className="profile-editor-form__grid">
        <Input
          placeholder="Имя"
          value={form.firstName}
          onChange={(v) => setField("firstName", v)}
          className="auth-input"
          fieldClassName="auth-input__field"
          invalid={attemptedSubmit && !fieldOk.firstName}
        />
        <Input
          placeholder="Фамилия"
          value={form.lastName}
          onChange={(v) => setField("lastName", v)}
          className="auth-input"
          fieldClassName="auth-input__field"
          invalid={attemptedSubmit && !fieldOk.lastName}
        />

        <Input
          placeholder="Отчество"
          value={form.middleName}
          onChange={(v) => setField("middleName", v)}
          className="auth-input"
          fieldClassName="auth-input__field"
          invalid={attemptedSubmit && !fieldOk.middleName}
        />
        <Input
          type="date"
          value={form.birthDate}
          onChange={(v) => setField("birthDate", v)}
          className="auth-input"
          fieldClassName="auth-input__field"
          invalid={attemptedSubmit && !fieldOk.birthDate}
        />

        <Input
          type="email"
          placeholder="Email"
          value={form.email}
          onChange={(v) => setField("email", v)}
          className="auth-input"
          fieldClassName="auth-input__field"
          invalid={attemptedSubmit && !fieldOk.email}
        />
        <Input
          type="tel"
          placeholder="Телефон"
          value={form.phone}
          onChange={(v) => setField("phone", v)}
          className="auth-input"
          fieldClassName="auth-input__field"
          invalid={attemptedSubmit && !fieldOk.phone}
        />

        <Input
          placeholder="Страна"
          value={form.country}
          onChange={(v) => setField("country", v)}
          className="auth-input"
          fieldClassName="auth-input__field"
          invalid={attemptedSubmit && !fieldOk.country}
        />
        <Input
          placeholder="Город"
          value={form.city}
          onChange={(v) => setField("city", v)}
          className="auth-input"
          fieldClassName="auth-input__field"
          invalid={attemptedSubmit && !fieldOk.city}
        />
        <SelectDropdown
          value={form.gender}
          options={GENDER_OPTIONS}
          onChange={(v) => setField("gender", v)}
          ariaLabel="Пол"
          className={
            attemptedSubmit && !fieldOk.gender
              ? "profile-editor-form__select profile-editor-form__select--invalid"
              : "profile-editor-form__select"
          }
        />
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
