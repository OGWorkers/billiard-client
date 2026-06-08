"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import Input from "@/components/form/InputComponent";
import SelectDropdown from "@/components/form/SelectDropdown";
import PrimaryArrowButton from "@/components/button/PrimaryArrowButton";
import { Checkbox } from "@/components/ui/checkbox";
import { RegisterRequest } from "@/types/user";
import "./register.css";
import { authService } from "@/services/authService";
import { useUserAuth } from "@/hooks/useUserAuth";
import { useToast } from "@/components/toast/ToastProvider";
import { isValidEmail } from "@/utils/email";
import { formatPhoneNumber, isValidContactPhone } from "@/utils/contactPhone";
import { getUserErrorMessage } from "@/utils/userError";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  Mail,
  MapPin,
  Phone,
  User,
} from "lucide-react";
import { geoService } from "@/services/geoService";
import ComboboxComponent from "@/components/form/ComboboxComponent";

export default function RegisterPage() {
  const { login } = useUserAuth();
  const [serverError, setServerError] = useState<string | null>(null);
  const [serverErrorAtFingerprint, setServerErrorAtFingerprint] = useState<
    string | null
  >(null);
  const [attemptedSubmit, setAttemptedSubmit] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [agreeTerms, setAgreeTerms] = useState(false);
  const [confirmPassword, setConfirmPassword] = useState("");
  const [form, setForm] = useState<RegisterRequest>({
    firstName: "",
    lastName: "",
    middleName: "",
    userType: "physical",
    birthDate: "",
    email: "",
    phone: "",
    gender: "",
    city: "",
    countryCode: "",
    password: "",
  });
  const router = useRouter();
  const { showToast } = useToast();
  const genderOptions = [
    { value: "", label: "Выберите" },
    { value: "male", label: "Мужской" },
    { value: "female", label: "Женский" },
  ];

  const [countries, setCountries] = useState<
    { value: string; label: string }[]
  >([]);
  const [cities, setCities] = useState<{ value: string; label: string }[]>([]);

  useEffect(() => {
    const loadCountries = async () => {
      try {
        const data = await geoService.getCountries();
        setCountries(data.map((c) => ({ value: c.code, label: c.name })));
      } catch (e) {
        console.error("Failed to load countries", e);
      }
    };
    loadCountries();
  }, []);

  useEffect(() => {
    if (!form.countryCode) return;
    const loadCities = async () => {
      try {
        const data = await geoService.getCities(form.countryCode);
        setCities(data.map((c) => ({ value: c, label: c })));
      } catch (e) {
        console.error(e);
      }
    };
    loadCities();
  }, [form.countryCode]);

  const fieldOk = useMemo(
    () => ({
      firstName: form.firstName.trim().length > 0,
      lastName: form.lastName.trim().length > 0,
      email: isValidEmail(form.email) || !form.email,
      gender: form.gender === "male" || form.gender === "female",
      phone: isValidContactPhone(form.phone),
      countryCode: form.countryCode.trim().length > 0,
      city: form.city.trim().length > 0,
      password: form.password.length >= 6,
      confirmPassword:
        confirmPassword.length > 0 && form.password === confirmPassword,
      agreeTerms,
    }),
    [form, confirmPassword, agreeTerms],
  );

  const getRegisterValidationMessage = useCallback((): string => {
    if (!fieldOk.lastName) return "Введите фамилию.";
    if (!fieldOk.firstName) return "Введите имя.";
    if (!fieldOk.email) return "Введите корректный email.";
    if (!fieldOk.gender) return "Выберите пол.";
    if (!fieldOk.phone) return "Введите корректный номер телефона.";
    if (!fieldOk.countryCode) return "Выберите страну.";
    if (!fieldOk.city) return "Выберите город.";
    if (!fieldOk.password) return "Пароль должен содержать минимум 6 символов.";
    if (!fieldOk.confirmPassword) return "Пароли не совпадают.";
    if (!fieldOk.agreeTerms) return "Нужно принять условия использования.";
    return "Проверьте заполнение формы.";
  }, [fieldOk]);

  const registerFingerprint = useMemo(
    () => JSON.stringify({ form, confirmPassword, agreeTerms }),
    [form, confirmPassword, agreeTerms],
  );

  const clientValidationMessage = useMemo(() => {
    if (!attemptedSubmit) return null;
    if (Object.values(fieldOk).every((value) => value)) return null;
    return getRegisterValidationMessage();
  }, [attemptedSubmit, fieldOk, getRegisterValidationMessage]);

  const serverErrorVisible =
    serverError !== null && serverErrorAtFingerprint === registerFingerprint;

  const registerAlertMessage =
    (serverErrorVisible ? serverError : null) ?? clientValidationMessage;

  const handleRegister = async () => {
    let fingerprintAtSubmit = registerFingerprint;
    try {
      setServerError(null);
      setServerErrorAtFingerprint(null);
      setAttemptedSubmit(true);

      if (Object.values(fieldOk).some((value) => !value)) {
        const message = getRegisterValidationMessage();
        showToast({
          variant: "error",
          title: "Регистрация не завершена",
          message,
        });
        return;
      }

      fingerprintAtSubmit = registerFingerprint;

      const payload: RegisterRequest = {
        firstName: form.firstName,
        lastName: form.lastName,
        middleName: form.middleName || undefined,
        birthDate: form.birthDate || undefined,
        userType: "physical",
        email: form.email,
        phone: form.phone,
        city: form.city,
        countryCode: form.countryCode,
        password: form.password,
        gender: form.gender,
      };

      await authService.register(payload);
      await login(form.phone, form.password);

      showToast({
        variant: "success",
        title: "Готово",
        message: "Аккаунт создан, вы вошли в систему.",
      });

      router.replace("/profile");
    } catch (e: unknown) {
      const message = getUserErrorMessage(
        e,
        "Не удалось завершить регистрацию. Проверьте данные и попробуйте снова.",
      );
      setServerError(message);
      setServerErrorAtFingerprint(fingerprintAtSubmit);
      showToast({ variant: "error", title: "Ошибка регистрации", message });
    }
  };

  return (
    <main className="register-layout">
      <motion.section
        className="register-showcase"
        initial={{ opacity: 0, y: 1 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, ease: "easeOut" }}
      >
        <div className="register-showcase__overlay" />
        <motion.div
          className="register-showcase__content"
          initial={{ opacity: 0, y: 1 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, ease: "easeOut" }}
        >
          <p className="register-showcase__kicker">Новый аккаунт</p>
          <h2>
            Регистрация <span>на платформе</span>
          </h2>
          <p className="register-showcase__desc">
            Укажите контакты, город и пароль — так вы попадёте в рейтинг, сможете
            подавать заявки на турниры и следить за статистикой.
          </p>
          <p className="register-showcase__desc">
            Возможности организатора (клубы, турниры, объявления) открываются по
            подписке — оформить её можно в профиле после регистрации.
          </p>
          <div className="register-showcase__features">
            {[
              "Рейтинг игроков",
              "Запись на турниры",
              "Клубы и карта филиалов",
              "Профиль и статистика",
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
        initial={{ opacity: 0, y: 1 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, ease: "easeOut" }}
      >
        <div className="register-card">
          <motion.div
            className="register-tabs"
            initial={{ opacity: 0, y: 1 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, ease: "easeOut" }}
          >
            <Link href="/login" className="register-tab">
              Вход
            </Link>
            <span className="register-tab register-tab--active">
              Регистрация
            </span>
          </motion.div>

          <motion.div
            className="register-card__header"
            initial={{ opacity: 0, y: 1 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, ease: "easeOut" }}
          >
            <div>
              <h1 className="register-card__title">Данные для входа</h1>
              <p className="register-card__subtitle">
                Телефон понадобится для входа, как в форме логина
              </p>
            </div>
          </motion.div>

          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key="register-step"
              initial={{ opacity: 0, y: 1 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -5 }}
              transition={{ duration: 0.3, ease: "easeOut" }}
            >
              <form
                className="register-step-form"
                noValidate
                onSubmit={(e) => {
                  e.preventDefault();
                  void handleRegister();
                }}
              >
                <div className="register-card__grid">
                  <label className="register-field">
                    <Input
                      label="Фамилия"
                      required
                      value={form.lastName}
                      onChange={(value) =>
                        setForm((prev) => ({ ...prev, lastName: value }))
                      }
                      placeholder="Введите фамилию"
                      invalid={attemptedSubmit && !fieldOk.lastName}
                      leadingIcon={<User size={14} />}
                    />
                  </label>
                  <label className="register-field">
                    <Input
                      label="Имя"
                      required
                      value={form.firstName}
                      onChange={(value) =>
                        setForm((prev) => ({ ...prev, firstName: value }))
                      }
                      placeholder="Введите имя"
                      invalid={attemptedSubmit && !fieldOk.firstName}
                      leadingIcon={<User size={14} />}
                    />
                  </label>
                  <label className="register-field">
                    <Input
                      label="Отчество (необязательно)"
                      value={form.middleName}
                      onChange={(value) =>
                        setForm((prev) => ({ ...prev, middleName: value }))
                      }
                      placeholder="Введите отчество"
                      leadingIcon={<User size={14} />}
                    />
                  </label>
                  <div className="register-field">
                    <SelectDropdown
                      label="Пол"
                      required
                      value={form.gender}
                      options={genderOptions}
                      onChange={(value) =>
                        setForm((prev) => ({ ...prev, gender: value }))
                      }
                      ariaLabel="Пол"
                      invalid={attemptedSubmit && !fieldOk.gender}
                      leadingIcon={<User size={14} />}
                    />
                  </div>

                  <label className="register-field register-field--full">
                    <Input
                      label="Электронная почта (необязательная)"
                      type="email"
                      value={form.email}
                      onChange={(value) =>
                        setForm((prev) => ({ ...prev, email: value }))
                      }
                      placeholder="Введите почту"
                      invalid={attemptedSubmit && !fieldOk.email}
                      leadingIcon={<Mail size={14} />}
                    />
                  </label>
                  <label className="register-field register-field--full">
                    <Input
                      label="Номер телефона"
                      required
                      type="tel"
                      value={form.phone}
                      onChange={(value) =>
                        setForm((prev) => ({
                          ...prev,
                          phone: formatPhoneNumber(value),
                        }))
                      }
                      placeholder="+7 000 000-00-00"
                      invalid={attemptedSubmit && !fieldOk.phone}
                      leadingIcon={<Phone size={14} />}
                    />
                  </label>

                  <div className="register-field">
                    <ComboboxComponent
                      items={countries}
                      label="Выберите страну"
                      placeholder="Страна"
                      required
                      invalid={attemptedSubmit && !fieldOk.countryCode}
                      getKey={(item) => item.value}
                      getValue={(item) => item.label}
                      onChange={(key) =>
                        setForm((prev) => ({ ...prev, countryCode: key, city: "" }))
                      }
                      leadingIcon={<MapPin size={14} />}
                    />
                  </div>
                  <div className="register-field">
                    <ComboboxComponent
                      items={cities}
                      label="Выберите город"
                      placeholder="Город"
                      required
                      invalid={attemptedSubmit && !fieldOk.city}
                      getKey={(item) => item.value}
                      getValue={(item) => item.label}
                      onChange={(value) =>
                        setForm((prev) => ({ ...prev, city: value }))
                      }
                      leadingIcon={<MapPin size={14} />}
                    />
                  </div>

                  <label className="register-field">
                    <Input
                      label="Пароль"
                      required
                      type={showPassword ? "text" : "password"}
                      value={form.password}
                      onChange={(value) =>
                        setForm((prev) => ({ ...prev, password: value }))
                      }
                      placeholder="Пароль"
                      invalid={attemptedSubmit && !fieldOk.password}
                      leadingIcon={<Lock size={14} />}
                      trailingContent={
                        <button
                          type="button"
                          className="register-toggle"
                          onClick={() => setShowPassword((prev) => !prev)}
                          aria-label={
                            showPassword ? "Скрыть пароль" : "Показать пароль"
                          }
                        >
                          {showPassword ? <EyeOff size={14} /> : <Eye size={14} />}
                        </button>
                      }
                    />
                  </label>
                  <label className="register-field">
                    <Input
                      label="Подтвердите пароль"
                      required
                      type={showConfirmPassword ? "text" : "password"}
                      value={confirmPassword}
                      onChange={setConfirmPassword}
                      placeholder="Повторите пароль"
                      invalid={attemptedSubmit && !fieldOk.confirmPassword}
                      leadingIcon={<Lock size={14} />}
                      trailingContent={
                        <button
                          type="button"
                          className="register-toggle"
                          onClick={() => setShowConfirmPassword((prev) => !prev)}
                          aria-label={
                            showConfirmPassword
                              ? "Скрыть пароль"
                              : "Показать пароль"
                          }
                        >
                          {showConfirmPassword ? (
                            <EyeOff size={14} />
                          ) : (
                            <Eye size={14} />
                          )}
                        </button>
                      }
                    />
                  </label>
                </div>

                <label className="register-check">
                  <Checkbox
                    checked={agreeTerms}
                    onCheckedChange={(checked) => setAgreeTerms(checked === true)}
                    aria-label="Принять условия использования"
                  />
                  <span>
                    Я принимаю <Link href="/terms">Условия использования</Link>
                  </span>
                </label>

                {registerAlertMessage ? (
                  <div className="auth-alert auth-alert--error" role="alert">
                    {registerAlertMessage}
                  </div>
                ) : null}

                <PrimaryArrowButton
                  text="Создать аккаунт"
                  htmlType="submit"
                  className="register-submit"
                  arrow={ArrowRight}
                  width="100%"
                />
              </form>
            </motion.div>
          </AnimatePresence>

          <Link href="/" className="register-back-home">
            <ArrowLeft size={12} /> На главную
          </Link>
        </div>
      </motion.section>
    </main>
  );
}
