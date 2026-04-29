"use client";

import { useMemo, useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import Input from "@/components/form/InputComponent";
import PrimaryArrowButton from "@/components/button/PrimaryArrowButton";
import { isValidEmail } from "@/utils/email";
import { isValidContactPhone } from "@/utils/contactPhone";
import { getUserErrorMessage } from "@/utils/userError";
import { useToast } from "@/components/toast/ToastProvider";
import "@/app/(public)/login/login.css";
import {
  ArrowRight,
  ArrowLeft,
  Eye,
  EyeOff,
  Lock,
  Mail,
  Phone,
  CheckCircle2,
} from "lucide-react";
import "./forgot-password.css";

export default function ForgotPasswordPage() {
  const [step, setStep] = useState(1);
  const [method, setMethod] = useState<"phone" | "email">("email");
  const [contactValue, setContactValue] = useState("");
  const [code, setCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [attemptedSubmit, setAttemptedSubmit] = useState(false);
  const [resendTimer, setResendTimer] = useState(0);

  const router = useRouter();
  const { showToast } = useToast();

  // Timer for resend code
  useEffect(() => {
    if (resendTimer > 0) {
      const timer = setTimeout(() => setResendTimer(resendTimer - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [resendTimer]);

  const fieldOk = useMemo(() => {
    if (step === 1) {
      return {
        contact: method === "email"
          ? isValidEmail(contactValue)
          : isValidContactPhone(contactValue),
      };
    }
    return {
      code: code.length === 6,
      newPassword: newPassword.length >= 6,
      confirmPassword: confirmPassword === newPassword && confirmPassword.length > 0,
    };
  }, [step, method, contactValue, code, newPassword, confirmPassword]);

  const formValid = step === 1
    ? fieldOk.contact
    : fieldOk.code && fieldOk.newPassword && fieldOk.confirmPassword;

  const handleSendCode = async () => {
    setAttemptedSubmit(true);
    try {
      setLoading(true);
      setErrors({});

      if (!fieldOk.contact) {
        const message = method === "email"
          ? "Введите корректный email."
          : "Введите корректный номер телефона.";
        setErrors({ contact: message });
        showToast({
          variant: "error",
          title: "Ошибка",
          message,
        });
        return;
      }

      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1500));

      setStep(2);
      setResendTimer(30);

      showToast({
        variant: "success",
        title: "Код отправлен",
        message: `Если аккаунт существует, код отправлен на ${method === "email" ? "email" : "телефон"}`,
      });
    } catch (e: unknown) {
      const message = getUserErrorMessage(e, "Не удалось отправить код. Попробуйте позже.");
      setErrors({ contact: message });
      showToast({
        variant: "error",
        title: "Ошибка",
        message,
      });
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async () => {
    setAttemptedSubmit(true);
    try {
      setLoading(true);
      setErrors({});

      if (!fieldOk.code) {
        setErrors({ code: "Введите корректный код из 6 цифр" });
        return;
      }

      if (!fieldOk.newPassword) {
        setErrors({ newPassword: "Пароль должен содержать минимум 6 символов" });
        return;
      }

      if (!fieldOk.confirmPassword) {
        setErrors({ confirmPassword: "Пароли не совпадают" });
        return;
      }

      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1500));

      showToast({
        variant: "success",
        title: "Пароль изменен",
        message: "Пароль успешно сброшен. Теперь вы можете войти.",
      });

      router.push("/login");
    } catch (e: unknown) {
      const message = getUserErrorMessage(e, "Не удалось сбросить пароль. Попробуйте позже.");
      setErrors({ general: message });
      showToast({
        variant: "error",
        title: "Ошибка",
        message,
      });
    } finally {
      setLoading(false);
    }
  };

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

  const handleResendCode = async () => {
    if (resendTimer > 0) return;

    try {
      setLoading(true);
      await new Promise(resolve => setTimeout(resolve, 1000));
      setResendTimer(30);

      showToast({
        variant: "success",
        title: "Код отправлен повторно",
        message: `Новый код отправлен на ${method === "email" ? "email" : "телефон"}`,
      });
    } catch (e: unknown) {
      const message = getUserErrorMessage(e, "Не удалось отправить код. Попробуйте позже.");
      showToast({
        variant: "error",
        title: "Ошибка",
        message,
      });
    } finally {
      setLoading(false);
    }
  };

  const handleBackToLogin = () => {
    router.push("/login");
  };

  const handleBackToStep1 = () => {
    setStep(1);
    setCode("");
    setNewPassword("");
    setConfirmPassword("");
    setErrors({});
    setAttemptedSubmit(false);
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
          <p className="auth-showcase__kicker">Восстановление доступа</p>
          <h2>
            Создайте <span>новый пароль</span>
          </h2>
          <p className="auth-showcase__desc">
            Безопасно восстановите доступ к вашему аккаунту. Мы отправим код подтверждения
            на ваш email или телефон для создания нового пароля.
          </p>
          <p className="auth-showcase__desc">
            Следуйте инструкциям в сообщении и создайте надежный пароль для защиты
            вашего личного кабинета.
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
            className="auth-card__header"
            initial={{ opacity: 0, y: 1 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, ease: "easeOut" }}
          >
            <h1 className="auth-card__title">Восстановление пароля</h1>
            <p className="auth-card__subtitle">
              {step === 1
                ? "Выберите способ восстановления и введите данные"
                : "Введите код из сообщения и создайте новый пароль"
              }
            </p>
          </motion.div>

          <motion.div
            className="auth-card__body"
            initial={{ opacity: 0, y: 1 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, ease: "easeOut" }}
          >
            {step === 1 ? (
              <>
                {/* Method Selection */}
                <div className="auth-method-selector">
                  <label className="auth-method-option">
                    <input
                      type="radio"
                      name="method"
                      value="email"
                      checked={method === "email"}
                      onChange={() => setMethod("email")}
                    />
                    <div className="auth-method-option__content">
                      <Mail size={16} />
                      <span>Email</span>
                    </div>
                  </label>
                  <label className="auth-method-option">
                    <input
                      type="radio"
                      name="method"
                      value="phone"
                      checked={method === "phone"}
                      onChange={() => setMethod("phone")}
                    />
                    <div className="auth-method-option__content">
                      <Phone size={16} />
                      <span>Телефон</span>
                    </div>
                  </label>
                </div>

                {/* Contact Input */}
                <label className="auth-field">
                  <Input
                    label={method === "email" ? "Электронная почта" : "Номер телефона"}
                    required
                    type={method === "email" ? "email" : "tel"}
                    placeholder={method === "email" ? "Введите email" : "+7 (XXX) XXX-XX-XX"}
                    value={contactValue}
                    onChange={(value) =>
                      setContactValue(
                        method === "phone" ? formatPhoneNumber(value) : value
                      )
                    }
                    invalid={attemptedSubmit && !fieldOk.contact}
                    leadingIcon={method === "email" ? <Mail size={15} /> : <Phone size={15} />}
                  />
                  {errors.contact && (
                    <div className="auth-field-error">{errors.contact}</div>
                  )}
                </label>

                <PrimaryArrowButton
                  text="Получить код"
                  onClick={handleSendCode}
                  className="auth-submit"
                  arrow={ArrowRight}
                  width="100%"
                  disabled={loading || !formValid}
                />
              </>
            ) : (
              <>
                {/* Code Input */}
                <label className="auth-field">
                  <Input
                    label="Код подтверждения"
                    required
                    type="text"
                    placeholder="000000"
                    value={code}
                    onChange={(value) => setCode(value.slice(0, 6))}
                    invalid={attemptedSubmit && !fieldOk.code}
                  />
                  {errors.code && (
                    <div className="auth-field-error">{errors.code}</div>
                  )}
                  <div className="auth-resend-container">
                    {resendTimer > 0 ? (
                      <span className="auth-resend-timer">
                        Отправить код повторно через {resendTimer} сек
                      </span>
                    ) : (
                      <button
                        type="button"
                        className="auth-resend-link"
                        onClick={handleResendCode}
                        disabled={loading}
                      >
                        Отправить код повторно
                      </button>
                    )}
                  </div>
                </label>

                {/* New Password */}
                <label className="auth-field">
                  <Input
                    label="Новый пароль"
                    required
                    type={showPassword ? "text" : "password"}
                    placeholder="••••••••"
                    value={newPassword}
                    onChange={setNewPassword}
                    invalid={attemptedSubmit && !fieldOk.newPassword}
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
                  {errors.newPassword && (
                    <div className="auth-field-error">{errors.newPassword}</div>
                  )}
                </label>

                {/* Confirm Password */}
                <label className="auth-field">
                  <Input
                    label="Подтвердите пароль"
                    required
                    type={showConfirmPassword ? "text" : "password"}
                    placeholder="••••••••"
                    value={confirmPassword}
                    onChange={setConfirmPassword}
                    invalid={attemptedSubmit && !fieldOk.confirmPassword}
                    leadingIcon={<Lock size={15} />}
                    trailingContent={
                      <button
                        type="button"
                        className="auth-input-wrap__toggle"
                        onClick={() => setShowConfirmPassword((prev) => !prev)}
                        aria-label={showConfirmPassword ? "Скрыть пароль" : "Показать пароль"}
                      >
                        {showConfirmPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                      </button>
                    }
                  />
                  {errors.confirmPassword && (
                    <div className="auth-field-error">{errors.confirmPassword}</div>
                  )}
                </label>

                {errors.general && (
                  <div className="auth-alert auth-alert--error" role="alert">
                    {errors.general}
                  </div>
                )}

                <PrimaryArrowButton
                  text="Сбросить пароль"
                  onClick={handleResetPassword}
                  className="auth-submit"
                  arrow={ArrowRight}
                  width="100%"
                  disabled={loading || !formValid}
                />
              </>
            )}
          </motion.div>

          <div className="auth-card__footer" style={{ display: 'flex', justifyContent: 'center' }}>
            <button
              type="button"
              className="auth-card__link"
              onClick={step === 2 ? handleBackToStep1 : handleBackToLogin}
              style={{ display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer' }}
            >
              <ArrowLeft size={14} />
              <span>{step === 2 ? "Назад" : "Назад ко входу"}</span>
            </button>
          </div>

          <Link href="/login" className="auth-back-home">
            Ко входу
          </Link>
        </div>
      </motion.section>
    </main>
  );
}
