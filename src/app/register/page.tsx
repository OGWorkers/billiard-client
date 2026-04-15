"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import {
  authFadeUpTransition,
  authMotionEase,
  authMotionY,
  authStepDuration,
} from "../(auth)/authMotion";
import { RegisterRequest } from "@/types/user";
import "./register.css";
import { authService } from "@/services/authService";
import { useAuth } from "@/store/authStore";
import {
  ArrowLeft,
  Building2,
  Calendar,
  CheckCircle2,
  ChevronRight,
  Eye,
  EyeOff,
  Lock,
  Mail,
  MapPin,
  Phone,
  User,
} from "lucide-react";

type RoleType = "individual" | "organization";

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

export default function RegisterPage() {
  const [error, setError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [agreeTerms, setAgreeTerms] = useState(false);
  const [registerStep, setRegisterStep] = useState<1 | 2>(1);
  const [role, setRole] = useState<RoleType>("individual");
  const [confirmPassword, setConfirmPassword] = useState("");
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
  const router = useRouter();

  const handleRegister = async () => {
    try {
      setError(null);
      if (!agreeTerms) {
        setError("Нужно принять условия использования.");
        return;
      }
      if (form.password !== confirmPassword) {
        setError("Пароли не совпадают.");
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

  const roleCapabilities =
    role === "individual"
      ? [
          "Просмотр национального рейтинга",
          "Регистрация на турниры",
          "Личная статистика игрока",
          "Связь с клубами и тренерами",
        ]
      : [
          "Управление клубом/организацией",
          "Публикация и ведение турниров",
          "Управление составами и заявками",
          "Доступ к инструментам платформы",
        ];

  return (
    <main className="register-layout">
      <motion.section
        className="register-showcase"
        initial={{ opacity: 0, y: authMotionY }}
        animate={{ opacity: 1, y: 0 }}
        transition={authFadeUpTransition(0)}
      >
        <div className="register-showcase__overlay" />
        <motion.div
          className="register-showcase__content"
          initial={{ opacity: 0, y: authMotionY }}
          animate={{ opacity: 1, y: 0 }}
          transition={authFadeUpTransition(0.1)}
        >
          <p className="register-showcase__kicker">Регистрация игрока</p>
          <h2>
            Создайте <span>личный кабинет</span>
          </h2>
          <p className="register-showcase__desc">
            Заполните профиль для доступа к турнирам, рейтингу и клубам платформы.
            После регистрации вы получите персональный кабинет игрока, историю матчей.
          </p>
          <p className="register-showcase__desc">
            Для организаций доступны инструменты управления клубом, публикации
            турниров и работа с составами участников в едином интерфейсе.
          </p>
          <div className="register-showcase__features">
            {[
              "Национальный рейтинг игроков",
              "Регистрация на турниры",
              "Каталог клубов и тренеров",
              "Статистика и достижения",
            ].map((item) => (
              <div key={item} className="register-showcase__feature">
                <CheckCircle2 size={15} />
                <span>{item}</span>
              </div>
            ))}
          </div>
        </motion.div>
      </motion.section>

      <motion.section
        className="register-panel"
        initial={{ opacity: 0, y: authMotionY }}
        animate={{ opacity: 1, y: 0 }}
        transition={authFadeUpTransition(0)}
      >
        <div className="register-card">
          <motion.div
            className="register-tabs"
            initial={{ opacity: 0, y: authMotionY }}
            animate={{ opacity: 1, y: 0 }}
            transition={authFadeUpTransition(0.1)}
          >
            <Link href="/login" className="register-tab">
              Вход
            </Link>
            <span className="register-tab register-tab--active">Регистрация</span>
          </motion.div>

          <motion.div
            className="register-card__header"
            initial={{ opacity: 0, y: authMotionY }}
            animate={{ opacity: 1, y: 0 }}
            transition={authFadeUpTransition(0.2)}
          >
            <div>
              <h1 className="register-card__title">{registerStep === 1 ? "Создание аккаунта" : "Личные данные"}</h1>
              <p className="register-card__subtitle">
                {registerStep === 1 ? "Выберите тип аккаунта для начала" : "Заполните данные ниже"}
              </p>
            </div>
            <div className="register-steps" aria-hidden>
              <span className={registerStep >= 1 ? "active" : ""} />
              <span className={registerStep >= 2 ? "active" : ""} />
            </div>
          </motion.div>

          <AnimatePresence mode="wait" initial={false}>
            {registerStep === 1 ? (
            <motion.div
              key="register-step-1"
              className="register-step1"
              initial={{ opacity: 0, y: authMotionY }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -5 }}
              transition={{ duration: authStepDuration, ease: authMotionEase }}
            >
              <div className="register-role-grid">
                <button
                  type="button"
                  className={`register-role-card ${role === "individual" ? "is-active" : ""}`}
                  onClick={() => setRole("individual")}
                >
                  <div className="register-role-card__icon">
                    <User size={17} />
                  </div>
                  <div>
                    <p className="register-role-card__title">Физическое лицо</p>
                    <p className="register-role-card__desc">Игрок, любитель или болельщик</p>
                  </div>
                </button>
                <button
                  type="button"
                  className={`register-role-card ${role === "organization" ? "is-active" : ""}`}
                  onClick={() => setRole("organization")}
                >
                  <div className="register-role-card__icon">
                    <Building2 size={17} />
                  </div>
                  <div>
                    <p className="register-role-card__title">Юридическое лицо</p>
                    <p className="register-role-card__desc">Клуб, объединение или площадка</p>
                  </div>
                </button>
              </div>

              <div className="register-capabilities">
                <p className="register-capabilities__title">
                  {role === "individual" ? "Возможности для игрока" : "Возможности для организации"}
                </p>
                <div className="register-capabilities__list">
                  {roleCapabilities.map((item) => (
                    <div key={item} className="register-capability">
                      <span />
                      <p>{item}</p>
                    </div>
                  ))}
                </div>
              </div>

              <button type="button" className="register-submit" onClick={() => setRegisterStep(2)}>
                Продолжить как {role === "individual" ? "физическое лицо" : "юридическое лицо"} <ChevronRight size={15} />
              </button>
            </motion.div>
          ) : (
            <motion.div
              key="register-step-2"
              initial={{ opacity: 0, y: authMotionY }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -5 }}
              transition={{ duration: authStepDuration, ease: authMotionEase }}
            >
              <div className="register-top-row">
                <button type="button" className="register-back" onClick={() => setRegisterStep(1)}>
                  <ArrowLeft size={13} />
                  Назад к выбору типа
                </button>

                <div className="register-role-badge">
                  <User size={13} />
                  <span>{role === "individual" ? "Физическое лицо" : "Юридическое лицо"}</span>
                </div>
              </div>

              <div className="register-card__grid">
                <label className="register-field">
                  <span>Имя</span>
                  <div className="register-input-wrap">
                    <User size={14} />
                    <input
                      value={form.firstName}
                      onChange={(e) => setForm((prev) => ({ ...prev, firstName: e.target.value }))}
                      placeholder="Введите имя"
                    />
                  </div>
                </label>
                <label className="register-field">
                  <span>Фамилия</span>
                  <div className="register-input-wrap">
                    <User size={14} />
                    <input
                      value={form.lastName}
                      onChange={(e) => setForm((prev) => ({ ...prev, lastName: e.target.value }))}
                      placeholder="Введите фамилию"
                    />
                  </div>
                </label>
                <label className="register-field register-field--full">
                  <span>Отчество (необязательно)</span>
                  <div className="register-input-wrap">
                    <User size={14} />
                    <input
                      value={form.middleName}
                      onChange={(e) => setForm((prev) => ({ ...prev, middleName: e.target.value }))}
                      placeholder="Введите отчество"
                    />
                  </div>
                </label>
                <label className="register-field register-field--full">
                  <span>Электронная почта</span>
                  <div className="register-input-wrap">
                    <Mail size={14} />
                    <input
                      type="email"
                      value={form.email}
                      onChange={(e) => setForm((prev) => ({ ...prev, email: e.target.value }))}
                      placeholder="Введите почту"
                    />
                  </div>
                </label>
                <label className="register-field">
                  <span>Дата рождения</span>
                  <div className="register-input-wrap">
                    <Calendar size={14} />
                    <input
                      type="date"
                      value={form.birthDate}
                      onChange={(e) => setForm((prev) => ({ ...prev, birthDate: e.target.value }))}
                    />
                  </div>
                </label>
                <label className="register-field">
                  <span>Пол</span>
                  <select
                    value={form.gender}
                    onChange={(e) => setForm((prev) => ({ ...prev, gender: e.target.value }))}
                  >
                    <option value="">Выберите</option>
                    <option value="male">Мужской</option>
                    <option value="female">Женский</option>
                  </select>
                </label>
                <label className="register-field">
                  <span>Номер телефона</span>
                  <div className="register-input-wrap">
                    <Phone size={14} />
                    <input
                      type="tel"
                      value={form.phone}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          phone: formatPhoneNumber(e.target.value),
                        }))
                      }
                      placeholder="+7 000 000-00-00"
                    />
                  </div>
                </label>
                <label className="register-field">
                  <span>Город</span>
                  <div className="register-input-wrap">
                    <MapPin size={14} />
                    <input
                      type="text"
                      value={form.city}
                      onChange={(e) => setForm((prev) => ({ ...prev, city: e.target.value }))}
                      placeholder="Введите город"
                    />
                  </div>
                </label>
                <label className="register-field">
                  <span>Пароль</span>
                  <div className="register-input-wrap">
                    <Lock size={14} />
                    <input
                      type={showPassword ? "text" : "password"}
                      value={form.password}
                      onChange={(e) => setForm((prev) => ({ ...prev, password: e.target.value }))}
                      placeholder="Пароль"
                    />
                    <button
                      type="button"
                      className="register-toggle"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? "Скрыть пароль" : "Показать пароль"}
                    >
                      {showPassword ? <EyeOff size={14} /> : <Eye size={14} />}
                    </button>
                  </div>
                </label>
                <label className="register-field">
                  <span>Подтвердите пароль</span>
                  <div className="register-input-wrap">
                    <Lock size={14} />
                    <input
                      type={showConfirmPassword ? "text" : "password"}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Повторите пароль"
                    />
                    <button
                      type="button"
                      className="register-toggle"
                      onClick={() => setShowConfirmPassword((prev) => !prev)}
                      aria-label={showConfirmPassword ? "Скрыть пароль" : "Показать пароль"}
                    >
                      {showConfirmPassword ? <EyeOff size={14} /> : <Eye size={14} />}
                    </button>
                  </div>
                </label>
              </div>
              <label className="register-check">
                <input
                  type="checkbox"
                  checked={agreeTerms}
                  onChange={(e) => setAgreeTerms(e.target.checked)}
                />
                <span>
                  Я принимаю <a href="#">Условия использования</a> и <a href="#">Политику конфиденциальности</a>
                </span>
              </label>

              {error ? (
                <div className="register-alert" role="alert">
                  {error}
                </div>
              ) : null}

              <button type="button" className="register-submit" onClick={handleRegister}>
                Создать аккаунт <ChevronRight size={15} />
              </button>
            </motion.div>
          )}
          </AnimatePresence>

          <Link href="/" className="register-back-home">
            <ArrowLeft size={12} /> На главную
          </Link>
        </div>
      </motion.section>
    </main>
  );
}
