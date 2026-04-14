"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Input from "@/components/InputComponent";
import PrimaryButton from "@/components/button/PrimaryButton";
import SelectDropdown, { type SelectOption } from "@/components/SelectDropdown";
import { RegisterRequest } from "@/types/user";
import "./register.css";
import { authService } from "@/services/authService";
import { useAuth } from "@/store/authStore";
import { isValidContactPhone } from "@/utils/contactPhone";
import { isValidEmail } from "@/utils/email";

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
  const router = useRouter();

  const setField = (field: keyof RegisterRequest, value: string) => {
    setForm((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const fieldOk = useMemo(() => {
    return {
      firstName: form.firstName.trim().length > 0,
      lastName: form.lastName.trim().length > 0,
      middleName: (form.middleName ?? "").trim().length > 0,
      birthDate: (form.birthDate ?? "").trim().length > 0,
      email: isValidEmail(form.email),
      phone: isValidContactPhone(form.phone),
      city: form.city.trim().length > 0,
      gender: form.gender === "male" || form.gender === "female",
      password: form.password.length > 0,
    };
  }, [form]);

  const formValid = useMemo(
    () => Object.values(fieldOk).every(Boolean),
    [fieldOk],
  );

  const handleRegister = async () => {
    setAttemptedSubmit(true);
    try {
      setError(null);
      if (!formValid) {
        setError("Заполните все поля корректно.");
        return;
      }
      await authService.register(form);
      await useAuth.getState().login(form.email, form.password);

      router.replace("/profile");
    } catch (e: unknown) {
      const message =
        (e as any)?.response?.data?.message ||
        (e as any)?.response?.data?.error ||
        (e as any)?.message ||
        "Ошибка регистрации";
      setError(message);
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
            invalid={attemptedSubmit && !fieldOk.firstName}
          />
          <Input
            placeholder="Фамилия"
            value={form.lastName}
            onChange={(v) => setField("lastName", v)}
            {...inputFieldProps}
            invalid={attemptedSubmit && !fieldOk.lastName}
          />

          <Input
            placeholder="Отчество"
            value={form.middleName}
            onChange={(v) => setField("middleName", v)}
            {...inputFieldProps}
            invalid={attemptedSubmit && !fieldOk.middleName}
          />

          <Input
            type="date"
            value={form.birthDate}
            onChange={(v) => setField("birthDate", v)}
            {...inputFieldProps}
            invalid={attemptedSubmit && !fieldOk.birthDate}
          />

          <Input
            type="email"
            placeholder="Email"
            value={form.email}
            onChange={(v) => setField("email", v)}
            {...inputFieldProps}
            invalid={attemptedSubmit && !fieldOk.email}
          />
          <Input
            type="tel"
            placeholder="Телефон"
            value={form.phone}
            onChange={(v) => setField("phone", v)}
            {...inputFieldProps}
            invalid={attemptedSubmit && !fieldOk.phone}
          />

          <Input
            placeholder="Город"
            value={form.city}
            onChange={(v) => setField("city", v)}
            {...inputFieldProps}
            invalid={attemptedSubmit && !fieldOk.city}
          />
          <SelectDropdown
            value={form.gender}
            options={GENDER_OPTIONS}
            onChange={(v) => setField("gender", v)}
            ariaLabel="Пол"
            className={
              attemptedSubmit && !fieldOk.gender
                ? "register-page__select register-page__select--invalid"
                : "register-page__select"
            }
          />

          <Input
            type="password"
            placeholder="Пароль"
            value={form.password}
            onChange={(v) => setField("password", v)}
            className="auth-input auth-field-span-2"
            fieldClassName="auth-input__field"
            invalid={attemptedSubmit && !fieldOk.password}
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
