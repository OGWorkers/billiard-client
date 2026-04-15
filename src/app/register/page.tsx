"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import ProfileEditorForm from "@/components/profile/ProfileEditorForm";
import { RegisterRequest } from "@/types/user";
import "./register.css";
import { authService } from "@/services/authService";
import { useAuth } from "@/store/authStore";

export default function RegisterPage() {
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();
  const initialData = useMemo<RegisterRequest>(
    () => ({
      firstName: "",
      lastName: "",
      middleName: "",
      birthDate: "",
      email: "",
      phone: "",
      gender: "",
      city: "",
      password: "",
    }),
    [],
  );

  const handleRegister = async (form: RegisterRequest) => {
    try {
      setError(null);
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

  return (
    <main className="auth-page register-page">
      <div className="auth-card">
        <div className="auth-card__header">
          <h1 className="auth-card__title">Регистрация</h1>
          <p className="auth-card__subtitle">Создайте профиль игрока</p>
        </div>
        <div className="auth-card__body auth-card__body--register">
          <ProfileEditorForm
            initialData={initialData}
            submitText="Зарегистрироваться"
            onSubmit={handleRegister}
            externalError={error}
            submitButtonClassName="register-button"
          />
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
