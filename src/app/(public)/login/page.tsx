"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import "./login.css";
import Input from "@/components/form/InputComponent";
import PrimaryArrowButton from "@/components/button/PrimaryArrowButton";
import { useUserAuth } from "@/hooks/useUserAuth";
import { getUserErrorMessage } from "@/utils/userError";
import { useToast } from "@/components/toast/ToastProvider";
import {
  ArrowRight,
  Eye,
  EyeOff,
  Lock,
  CheckCircle2,
  Phone,
} from "lucide-react";
import { isValidContactPhone } from "@/utils/contactPhone";

export default function LoginPage() {
  const [phone, setPhone] = useState("");
  // const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  // const [rememberMe, setRememberMe] = useState(false);
  const [serverError, setServerError] = useState("");
  const [serverErrorAtFieldsKey, setServerErrorAtFieldsKey] = useState<
    string | null
  >(null);
  const [attemptedSubmit, setAttemptedSubmit] = useState(false);

  const router = useRouter();
  const { showToast } = useToast();

  const { login } = useUserAuth();

  // const transition = {
  //   duration: 0.8,
  //   delay: 0.5,
  //   ease: [0, 0.71, 0.2, 1.01],
  // };

  const formatPhoneNumber = (value: string): string => {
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
  };

  const fieldOk = useMemo(
    () => ({
      
      phone: isValidContactPhone(phone),
      password: password.length > 0,
    }),
    [phone, password],
  );

  const formValid = fieldOk.phone && fieldOk.password;

  const loginFieldsKey = useMemo(
    () => `${phone}\0${password}`,
    [phone, password],
  );

  const clientLoginValidationMessage = useMemo(() => {
    if (!attemptedSubmit || formValid) return null;
    return !fieldOk.phone
      ? "Введите корректный номер телефона."
      : "Введите пароль.";
  }, [attemptedSubmit, formValid, fieldOk]);

  const serverErrorVisible =
    serverError !== "" && serverErrorAtFieldsKey === loginFieldsKey;

  const loginAlertMessage =
    (serverErrorVisible ? serverError : "") || clientLoginValidationMessage;

  const handleLogin = async () => {
    let fieldsKeyAtSubmit = loginFieldsKey;
    setAttemptedSubmit(true);
    try {
      setServerError("");
      setServerErrorAtFieldsKey(null);
      if (!formValid) {
        const message = !fieldOk.phone
          ? "Введите корректный номер телефона."
          : "Введите пароль.";
        showToast({
          variant: "error",
          title: "Вход не выполнен",
          message,
        });
        return;
      }
      fieldsKeyAtSubmit = loginFieldsKey;
      await login(phone, password);
      showToast({
        variant: "success",
        title: "Вход выполнен",
        message: "Добро пожаловать!",
      });
      router.push("/profile");
    } catch (e: unknown) { // 4. Заменяем any на unknown
      const message = getUserErrorMessage(
        e,
        "Не удалось войти. Проверьте телефон и пароль.",
      );
      setServerError(message);
      setServerErrorAtFieldsKey(fieldsKeyAtSubmit);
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
          <p className="auth-showcase__kicker">Сервис для игроков и клубов</p>
          <h2>
            Турниры, <span>рейтинг</span> и клубы онлайн
          </h2>
          <p className="auth-showcase__desc">
            Здесь проходят турниры, ведётся рейтинг и собираются клубы на карте.
            Войдите по телефону и паролю — откроется профиль, заявки на события и
            участие в таблицах.
          </p>
          <p className="auth-showcase__desc">
            Для представителей клубов и организаций — отдельный сценарий:
            площадки, заявки участников и управление турнирами после регистрации.
          </p>
          <div className="auth-showcase__features">
            {[
              "Рейтинг игроков",
              "Запись на турниры",
              "Клубы и карта филиалов",
              "Профиль и статистика",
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
            <h1 className="auth-card__title">Вход</h1>
            <p className="auth-card__subtitle">
              Телефон и пароль — как при регистрации
            </p>
          </motion.div>

          <motion.div
            className="auth-card__body"
            initial={{ opacity: 0, y: 1 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, ease: "easeOut" }}
          >
            <form
              className="auth-card__body-form"
              noValidate
              onSubmit={(e) => {
                e.preventDefault();
                void handleLogin();
              }}
            >
            {/* <label className="auth-field">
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
            </label> */}

            <label className="auth-field">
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
            </label>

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
            {/* <Link href="/forgot-password" className="auth-card__link auth-card__link--small"> */}
              <span className="auth-card__link auth-card__link--small auth-card__link--disabled" aria-disabled="true">
                Забыли пароль?
              </span>
              {/* </Link> */}
            </div>

            {loginAlertMessage ? (
              <div className="auth-alert auth-alert--error" role="alert">
                {loginAlertMessage}
              </div>
            ) : null}

            <PrimaryArrowButton
              text="Войти"
              htmlType="submit"
              className="auth-submit"
              arrow={ArrowRight}
              width="100%"
            />
            </form>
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
