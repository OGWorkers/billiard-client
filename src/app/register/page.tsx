"use client";

import { useState } from "react";
import Link from "next/link";
import Input from "@/components/InputComponent";
import PrimaryButton from "@/components/button/PrimaryButton";
import { userService } from "@/services/userService";
import SelectDropdown, { type SelectOption } from "@/components/SelectDropdown";
import { RegisterRequest } from "@/types/user";
import "./register.css";
import { authService } from "@/services/authService";
import { isValidContactPhone } from "@/utils/contactPhone";

const GENDER_OPTIONS: SelectOption[] = [
  { value: "", label: "Выберите пол" },
  { value: "male", label: "Мужской" },
  { value: "female", label: "Женский" },
];

export default function RegisterPage() {
  const [form, setForm] = useState<RegisterRequest>({
    firstName: "",
    lastName: "",
    middleName: "",
    birthDate: "",
    email: "",
    phone: "",
    gender: "",
    city: "",
    password: "",
  });

  const [error, setError] = useState<string | null>(null);
  const [attemptedSubmit, setAttemptedSubmit] = useState(false);

  const setField = (field: keyof RegisterRequest, value: string) => {
    setForm((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const phoneOk = isValidContactPhone(form.phone);
  const genderOk = form.gender === "male" || form.gender === "female";

  const handleRegister = async () => {
    setAttemptedSubmit(true);
    try {
      setError(null);
      if (!phoneOk) {
        setError("Укажите корректный номер телефона (например, +7… или 8…).");
        return;
      }
      if (!genderOk) {
        setError("Выберите пол.");
        return;
      }
      await authService.register(form);
    } catch (e: any) {
      setError(e.message);
    }
  };

  const inputFieldProps = {
    className: "auth-input",
    fieldClassName: "auth-input__field",
  } as const;

  return (
    <main className="auth-page register-page">
      <div className="auth-card">
        <div className="auth-card__header">
          <h1 className="auth-card__title">Регистрация</h1>
          <p className="auth-card__subtitle">Создайте профиль игрока</p>
        </div>
        <div className="auth-card__body auth-card__body--register">
          <Input
            placeholder="Имя"
            value={form.firstName}
            onChange={(v) => setField("firstName", v)}
            {...inputFieldProps}
          />
          <Input
            placeholder="Фамилия"
            value={form.lastName}
            onChange={(v) => setField("lastName", v)}
            {...inputFieldProps}
          />

          <Input
            placeholder="Отчество"
            value={form.middleName}
            onChange={(v) => setField("middleName", v)}
            {...inputFieldProps}
          />

          <Input
            type="date"
            value={form.birthDate}
            onChange={(v) => setField("birthDate", v)}
            {...inputFieldProps}
          />

          <Input
            type="email"
            placeholder="Email"
            value={form.email}
            onChange={(v) => setField("email", v)}
            {...inputFieldProps}
          />
          <Input
            type="tel"
            placeholder="Телефон"
            value={form.phone}
            onChange={(v) => setField("phone", v)}
            {...inputFieldProps}
            invalid={attemptedSubmit && !phoneOk}
          />

          <Input
            placeholder="Город"
            value={form.city}
            onChange={(v) => setField("city", v)}
            {...inputFieldProps}
          />
          <SelectDropdown
            value={form.gender}
            options={GENDER_OPTIONS}
            onChange={(v) => setField("gender", v)}
            ariaLabel="Пол"
            className={attemptedSubmit && !genderOk ? "register-page__select register-page__select--invalid" : "register-page__select"}
          />

          <Input
            type="password"
            placeholder="Пароль"
            value={form.password}
            onChange={(v) => setField("password", v)}
            className="auth-input auth-field-span-2"
            fieldClassName="auth-input__field"
          />

          {error ? (
            <div className="auth-alert auth-alert--error" role="alert">
              {error}
            </div>
          ) : null}

          <PrimaryButton text="Зарегистрироваться" onClick={handleRegister} className="register-button" />
        </div>
        <p className="auth-card__footer">
          Уже есть аккаунт?{" "}
          <Link href="/login" className="auth-card__link">
            Войти
          </Link>
        </p>
      </div>
    </main>
  );
}
