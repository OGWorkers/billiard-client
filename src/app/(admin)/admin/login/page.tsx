"use client";

import { FormEvent, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  Mail,
  Shield,
} from "lucide-react";

import "@/app/(public)/login/login.css";
import "@/styles/buttons/PrimaryButton.css";
import "./admin-login.css";

import { adminService } from "@/services/admin/adminService";
import { getUserErrorMessage } from "@/utils/userError";
import { isValidEmail } from "@/utils/email";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [attemptedSubmit, setAttemptedSubmit] = useState(false);

  const fieldOk = useMemo(
    () => ({
      email: isValidEmail(email),
      password: password.length > 0,
    }),
    [email, password],
  );

  const formValid = fieldOk.email && fieldOk.password;

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setAttemptedSubmit(true);
    setError(null);

    if (!formValid) {
      const message = !fieldOk.email
        ? "Введите корректный email."
        : "Введите пароль.";
      setError(message);
      return;
    }

    setLoading(true);
    try {
      await adminService.login(email.trim(), password);
      router.replace("/admin");
    } catch (e: unknown) {
      const message = getUserErrorMessage(
        e,
        "Не удалось выполнить вход в админ-панель.",
      );
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="auth-layout">
      <section className="auth-showcase" aria-hidden="false">
        <div className="auth-showcase__overlay" />
        <div className="auth-showcase__content">
          <p className="auth-showcase__kicker">Администрирование</p>
          <h2>
            Панель <span>управления</span>
          </h2>
          <p className="auth-showcase__desc">
            Один токен в хранилище, как при обычном входе на сайт — отдельный админ-ключ не создаётся.
          </p>
          <div className="auth-showcase__features">
            {[
              "Один Bearer-токен в localStorage",
              "Заявки юрлиц и сводная статистика",
              "Без отдельного admin-токена",
            ].map((item) => (
              <div key={item} className="auth-feature">
                <CheckCircle2 size={15} aria-hidden />
                <span>{item}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="auth-panel">
        <div className="auth-card">
          <div className="auth-tabs" role="presentation">
            <span className="auth-tab auth-tab--active">
              <span className="admin-login__tab-label">
                <Shield size={16} aria-hidden />
                Админ
              </span>
            </span>
            <Link href="/login" className="auth-tab">
              Сайт
            </Link>
          </div>

          <div className="auth-card__header">
            <h1 className="auth-card__title">Вход в админ-панель</h1>
            <p className="auth-card__subtitle">
              Учётные данные администратора — токен сохраняется как у обычного входа
            </p>
          </div>

          <form className="auth-card__body" onSubmit={handleSubmit} noValidate>
            <label className="auth-field">
              <span>Email</span>
              <div className="auth-input-wrap">
                <Mail size={15} aria-hidden />
                <input
                  type="email"
                  name="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="email"
                  placeholder="admin@example.com"
                  className={
                    attemptedSubmit && !fieldOk.email ? "invalid" : undefined
                  }
                  aria-invalid={attemptedSubmit && !fieldOk.email}
                />
              </div>
            </label>

            <label className="auth-field">
              <span>Пароль</span>
              <div className="auth-input-wrap">
                <Lock size={15} aria-hidden />
                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                  placeholder="••••••••"
                  className={
                    attemptedSubmit && !fieldOk.password ? "invalid" : undefined
                  }
                  aria-invalid={attemptedSubmit && !fieldOk.password}
                />
                <button
                  type="button"
                  className="auth-input-wrap__toggle"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={
                    showPassword ? "Скрыть пароль" : "Показать пароль"
                  }
                >
                  {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </label>

            {error ? (
              <div className="auth-alert auth-alert--error" role="alert">
                {error}
              </div>
            ) : null}

            <button
              type="submit"
              disabled={loading}
              className="custom-button primary-button auth-submit"
              style={{ width: "100%" }}
            >
              {loading ? "Входим…" : "Войти"}
              {!loading ? <ArrowRight size={14} aria-hidden /> : null}
            </button>
          </form>

          <Link href="/" className="auth-back-home">
            На главную
          </Link>
        </div>
      </section>
    </main>
  );
}
