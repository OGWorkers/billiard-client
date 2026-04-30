"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import "./login.css";
import Input from "@/components/form/InputComponent";
import PrimaryArrowButton from "@/components/button/PrimaryArrowButton";
import { useUserAuth } from "@/hooks/useUserAuth";
import { isValidEmail } from "@/utils/email";
import { getUserErrorMessage } from "@/utils/userError";
import { useToast } from "@/components/toast/ToastProvider";
import {
  ArrowRight,
  Eye,
  EyeOff,
  Lock,
  Mail,
  CheckCircle2,
  // Phone,
} from "lucide-react";

export default function LoginPage() {
  // const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  // const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState("");
  const [attemptedSubmit, setAttemptedSubmit] = useState(false);

  const router = useRouter();
  const { showToast } = useToast();

  const { login } = useUserAuth();

  // const transition = {
  //   duration: 0.8,
  //   delay: 0.5,
  //   ease: [0, 0.71, 0.2, 1.01],
  // };

  // const formatPhoneNumber = (value: string): string => {
  //   const digits = value.replace(/\D/g, "");
  //   if (!digits) return "";

  //   let normalized = digits;
  //   if (normalized[0] === "8") {
  //     normalized = `7${normalized.slice(1)}`;
  //   } else if (normalized[0] !== "7") {
  //     normalized = `7${normalized}`;
  //   }

  //   const phoneDigits = normalized.slice(1, 11);
  //   const part1 = phoneDigits.slice(0, 3);
  //   const part2 = phoneDigits.slice(3, 6);
  //   const part3 = phoneDigits.slice(6, 8);
  //   const part4 = phoneDigits.slice(8, 10);

  //   let result = "+7";

  //   if (part1) {
  //     result += ` ${part1}`;
  //   }
  //   if (part2) {
  //     result += ` ${part2}`;
  //   }
  //   if (part3) {
  //     result += `-${part3}`;
  //   }
  //   if (part4) {
  //     result += `-${part4}`;
  //   }

  //   return result;
  // };

  const fieldOk = useMemo(
    () => ({
      // phone: phone.length > 0,
      email: isValidEmail(email),
      password: password.length > 0,
    }),
    [email, password],
  );

  const formValid = fieldOk.email && fieldOk.password;

  const handleLogin = async () => {
    setAttemptedSubmit(true);
    try {
      setError("");
      if (!formValid) {
        const message = !fieldOk.email
          ? "Введите корректный email."
          : "Введите пароль.";
        setError(message);
        showToast({
          variant: "error",
          title: "Вход не выполнен",
          message,
        });
        return;
      }
      await login(email, password);
      showToast({
        variant: "success",
        title: "Вход выполнен",
        message: "Добро пожаловать!",
      });
      router.push("/profile");
    } catch (e: unknown) { // 4. Заменяем any на unknown
      const message = getUserErrorMessage(
        e,
        "Не удалось войти. Проверьте email и пароль.",
      );
      setError(message);
      showToast({
        variant: "error",
        title: "Ошибка входа",
        message,
      });
    }
  };

  return (
    <main className="auth-layout">
      <motion.section
        className="auth-showcase"
        initial={{ opacity: 0, y: 1 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, ease: "easeOut" }}
      >
        <div className="auth-showcase__overlay" />
        <motion.div
          className="auth-showcase__content"
          initial={{ opacity: 0, y: 1 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, ease: "easeOut" }}
        >
          <p className="auth-showcase__kicker">Официальная платформа</p>
          <h2>
            Экосистема <span>бильярдного</span> сообщества
          </h2>
          <p className="auth-showcase__desc">
            Официальная платформа для турниров, рейтингов и клубов. Войдите в
            аккаунт, чтобы видеть личный профиль, историю матчей и динамику
            рейтинга.
          </p>
          <p className="auth-showcase__desc">
            Для организаторов доступны инструменты управления турнирами и
            быстрый доступ к заявкам.
          </p>
          <div className="auth-showcase__features">
            {[
              "Национальный рейтинг игроков",
              "Регистрация на турниры",
              "Каталог клубов и тренеров",
              "Статистика и достижения",
            ].map((item) => (
              <div key={item} className="auth-feature">
                <CheckCircle2 size={15} />
                <span>{item}</span>
              </div>
            ))}
          </div>
        </motion.div>
      </motion.section>

      <motion.section
        className="auth-panel"
        initial={{ opacity: 0, y: 1 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, ease: "easeOut" }}
      >
        <div className="auth-card">
          <motion.div
            className="auth-tabs"
            initial={{ opacity: 0, y: 1 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, ease: "easeOut" }}
          >
            <span className="auth-tab auth-tab--active">
              Вход 
            </span>
            <Link href="/register" className="auth-tab">
              Регистрация
            </Link>
          </motion.div>

          <motion.div
            className="auth-card__header"
            initial={{ opacity: 0, y: 1 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, ease: "easeOut" }}
          >
            <h1 className="auth-card__title">Вход в аккаунт</h1>
            <p className="auth-card__subtitle">
              Войдите, чтобы открыть профиль и турниры
            </p>
          </motion.div>

          <motion.div
            className="auth-card__body"
            initial={{ opacity: 0, y: 1 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, ease: "easeOut" }}
          >
            <label className="auth-field">
              <Input
                label="Электронная почта"
                required
                type="email"
                placeholder="Введите почту"
                value={email}
                onChange={setEmail}
                invalid={attemptedSubmit && !fieldOk.email}
                leadingIcon={<Mail size={15} />}
              />
            </label>

            {/* <label className="auth-field">
              <Input
                label="Телефон"
                required
                type="tel"
                placeholder="+7 XXX XXX-XX-XX"
                value={phone}
                onChange={(value) => setPhone(formatPhoneNumber(value))}
                invalid={attemptedSubmit && !fieldOk.phone}
                leadingIcon={<Phone size={15} />}
              />
            </label> */}

            <label className="auth-field">
              <Input
                label="Пароль"
                required
                type={showPassword ? "text" : "password"}
                placeholder="••••••••"
                value={password}
                onChange={setPassword}
                invalid={attemptedSubmit && !fieldOk.password}
                leadingIcon={<Lock size={15} />}
                trailingContent={
                  <button
                    type="button"
                    className="auth-input-wrap__toggle"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? "Скрыть пароль" : "Показать пароль"}
                  >
                    {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                }
              />
            </label>

            <div className="auth-forgot-password">
              <Link href="/forgot-password" className="auth-card__link auth-card__link--small">
                Забыли пароль?
              </Link>
            </div>

            {error ? (
              <div className="auth-alert auth-alert--error" role="alert">
                {error}
              </div>
            ) : null}

            <PrimaryArrowButton
              text="Войти"
              onClick={handleLogin}
              className="auth-submit"
              arrow={ArrowRight}
              width="100%"
            />
          </motion.div>

          <p className="auth-card__footer">
            Нет аккаунта?{" "}
            <Link href="/register" className="auth-card__link">
              Регистрация
            </Link>
          </p>
          <Link href="/" className="auth-back-home">
            На главную
          </Link>
        </div>
      </motion.section>
    </main>
  );
}
