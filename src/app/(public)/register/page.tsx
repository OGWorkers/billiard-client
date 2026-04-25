"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import Input from "@/components/form/InputComponent";
import SelectDropdown from "@/components/form/SelectDropdown";
import PrimaryArrowButton from "@/components/button/PrimaryArrowButton";
import { Checkbox } from "@/components/ui/checkbox";
import { RegisterRequest, RegisterJuridicalRequest } from "@/types/user";
import "./register.css";
import { authService } from "@/services/authService";
import { useUserAuth } from "@/hooks/useUserAuth";
import { useToast } from "@/components/toast/ToastProvider";
import { isValidEmail } from "@/utils/email";
import { isValidContactPhone } from "@/utils/contactPhone";
import { getUserErrorMessage } from "@/utils/userError";
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Calendar,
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

type UserType = "physical" | "juridical";
type JuridicalKind = "" | "too" | "ip";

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
  const { login } = useUserAuth();
  const [error, setError] = useState<string | null>(null);
  const [attemptedSubmit, setAttemptedSubmit] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [agreeTerms, setAgreeTerms] = useState(false);
  const [registerStep, setRegisterStep] = useState<1 | 2>(1);
  const [userType, setUserType] = useState<UserType>("physical");
  const [juridicalKind, setJuridicalKind] = useState<JuridicalKind>("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [form, setForm] = useState<RegisterRequest>({
    firstName: "",
    lastName: "",
    middleName: "",
    userType: "physical",
    organizationName: "",
    businessIdNumber: "",
    individualIdNumber: "",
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

        setCountries(
          data.map((c) => ({
            value: c.code,
            label: c.name,
          })),
        );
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

        setCities(
          data.map((c) => ({
            value: c,
            label: c,
          })),
        );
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
      middleName:
        userType === "juridical" ? (form.middleName ?? "").trim().length > 0 : true,
      organizationName:
        userType === "juridical" ? (form.organizationName ?? "").trim().length > 0 : true,
      businessIdNumber:
        userType === "juridical" && juridicalKind === "too"
          ? /^\d{12}$/.test((form.businessIdNumber ?? "").trim())
          : true,
      individualIdNumber:
        userType === "juridical" && juridicalKind === "ip"
          ? /^\d{12}$/.test((form.individualIdNumber ?? "").trim())
          : true,
      juridicalKind:
        userType === "juridical" ? juridicalKind === "too" || juridicalKind === "ip" : true,
      email: isValidEmail(form.email),
      // DEV: для юрлица пол/пароль/согласие не требуются
      gender: userType === "juridical" ? true : form.gender === "male" || form.gender === "female",
      phone: isValidContactPhone(form.phone),
      countryCode: form.countryCode.trim().length > 0,
      city: form.city.trim().length > 0,
      password: userType === "juridical" ? true : form.password.length >= 6,
      confirmPassword: userType === "juridical" ? true : confirmPassword.length > 0 && form.password === confirmPassword,
      agreeTerms: userType === "juridical" ? true : agreeTerms,
    }),
    [form, confirmPassword, agreeTerms, userType, juridicalKind],
  );

  function getRegisterValidationMessage(): string {
    if (!fieldOk.firstName) return "Введите имя.";
    if (!fieldOk.lastName) return "Введите фамилию.";
    if (!fieldOk.middleName) return "Для юридического лица отчество обязательно.";
    if (!fieldOk.organizationName)
      return "Укажите название организации или ИП.";
    if (!fieldOk.juridicalKind) return "Выберите тип организации.";
    if (!fieldOk.businessIdNumber) return "БИН должен содержать 12 цифр.";
    if (!fieldOk.individualIdNumber) return "ИИН должен содержать 12 цифр.";
    if (!fieldOk.email) return "Введите корректный email.";
    if (!fieldOk.gender) return "Выберите пол.";
    if (!fieldOk.phone) return "Введите корректный номер телефона.";
    if (!fieldOk.countryCode) return "Выберите страну.";
    if (!fieldOk.city) return "Выберите город.";
    if (!fieldOk.password) return "Пароль должен содержать минимум 6 символов.";
    if (!fieldOk.confirmPassword) return "Пароли не совпадают.";
    if (!fieldOk.agreeTerms) return "Нужно принять условия использования.";
    return "Проверьте заполнение формы.";
  }

  // DEV: старый единый обработчик закомментирован — теперь physical/juridical обрабатываются отдельно
  // const handleRegisterOld = async () => {
  //   try {
  //     setAttemptedSubmit(true);
  //     setError(null);
  //     if (Object.values(fieldOk).some((value) => !value)) {
  //       const message = getRegisterValidationMessage();
  //       setError(message);
  //       showToast({ variant: "error", title: "Регистрация не завершена", message });
  //       return;
  //     }
  //     await authService.register(form);
  //     await login(form.email, form.password);
  //     showToast({ variant: "success", title: "Аккаунт создан", message: "Регистрация выполнена успешно." });
  //     router.replace("/profile");
  //   } catch (e: unknown) {
  //     const message = getUserErrorMessage(e, "Не удалось завершить регистрацию. Проверьте данные и попробуйте снова.");
  //     setError(message);
  //     showToast({ variant: "error", title: "Ошибка регистрации", message });
  //   }
  // };

  const handleRegister = async () => {
    try {
      setAttemptedSubmit(true);
      setError(null);

      if (Object.values(fieldOk).some((value) => !value)) {
        const message = getRegisterValidationMessage();
        setError(message);
        showToast({ variant: "error", title: "Регистрация не завершена", message });
        return;
      }

      if (userType === "juridical") {
        // DEV: бэкенд пока требует Gender и Password как required на общем эндпоинте /auth/register.
        // TODO: убрать заглушки, когда бэкендер добавит отдельный эндпоинт или уберёт required с этих полей для юрлица.
        const payload: RegisterJuridicalRequest & { gender: string; password: string } = {
          firstName: form.firstName,
          lastName: form.lastName,
          middleName: (form.middleName ?? "").trim(),
          userType: "juridical",
          organizationName: form.organizationName ?? "",
          businessIdNumber: juridicalKind === "too" ? (form.businessIdNumber ?? undefined) : undefined,
          individualIdNumber: juridicalKind === "ip" ? (form.individualIdNumber ?? undefined) : undefined,
          email: form.email,
          phone: form.phone,
          city: form.city,
          countryCode: form.countryCode,
          // DEV-заглушки: нужны только пока бэкенд валидирует эти поля как required
          gender: "male",
          password: `dev_${Date.now()}`,
        };

        await authService.registerJuridical(payload);

        // DEV: пока нет страницы «заявка отправлена» — редирект на главную
        console.log("[DEV] Juridical registration submitted:", payload);
        showToast({
          variant: "success",
          title: "Заявка отправлена",
          message: "Ваша заявка на регистрацию отправлена на рассмотрение администратору.",
        });
        router.replace("/");
        return;
      }

      // physical — стандартная регистрация
      await authService.register(form);
      await login(form.email, form.password);
      showToast({
        variant: "success",
        title: "Аккаунт создан",
        message: "Регистрация выполнена успешно.",
      });
      router.replace("/profile");
    } catch (e: unknown) {
      const message = getUserErrorMessage(
        e,
        "Не удалось завершить регистрацию. Проверьте данные и попробуйте снова.",
      );
      setError(message);
      showToast({ variant: "error", title: "Ошибка регистрации", message });
    }
  };

  const userTypeCapabilities =
    userType === "physical"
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

  const handleUserTypeChange = (type: "physical" | "juridical") => {
    setUserType(type);
    setJuridicalKind("");

    setForm((prev) => ({
      ...prev,
      organizationName: "",
      businessIdNumber: "",
      individualIdNumber: "",
    }));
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
          <p className="register-showcase__kicker">Регистрация игрока</p>
          <h2>
            Создайте <span>личный кабинет</span>
          </h2>
          <p className="register-showcase__desc">
            Заполните профиль для доступа к турнирам, рейтингу и клубам
            платформы. После регистрации вы получите персональный кабинет
            игрока, историю матчей.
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
              <h1 className="register-card__title">
                {registerStep === 1 ? "Создание аккаунта" : "Личные данные"}
              </h1>
              <p className="register-card__subtitle">
                {registerStep === 1
                  ? "Выберите тип аккаунта для начала"
                  : "Заполните данные ниже"}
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
                initial={{ opacity: 0, y: 1 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -5 }}
                transition={{ duration: 0.3, ease: "easeOut" }}
              >
                <div className="register-user-type-grid">
                  <button
                    type="button"
                    className={`register-user-type-card ${
                      userType === "physical" ? "is-active" : ""
                    }`}
                    onClick={() => handleUserTypeChange("physical")}
                  >
                    <div className="register-user-type-card__icon">
                      <User size={17} />
                    </div>
                    <div>
                      <p className="register-user-type-card__title">
                        Физическое лицо
                      </p>
                      <p className="register-user-type-card__desc">
                        Игрок, любитель или болельщик
                      </p>
                    </div>
                  </button>

                  <button
                    type="button"
                    className={`register-user-type-card ${
                      userType === "juridical" ? "is-active" : ""
                    }`}
                    onClick={() => handleUserTypeChange("juridical")}
                  >
                    <div className="register-user-type-card__icon">
                      <Building2 size={17} />
                    </div>
                    <div>
                      <p className="register-user-type-card__title">
                        Юридическое лицо
                      </p>
                      <p className="register-user-type-card__desc">
                        Клуб, объединение или площадка
                      </p>
                    </div>
                  </button>
                </div>

                <div className="register-capabilities">
                  <p className="register-capabilities__title">
                    {userType === "physical"
                      ? "Возможности для игрока"
                      : "Возможности для организации"}
                  </p>
                  <div className="register-capabilities__list">
                    {userTypeCapabilities.map((item) => (
                      <div key={item} className="register-capability">
                        <span />
                        <p>{item}</p>
                      </div>
                    ))}
                  </div>
                </div>

                <PrimaryArrowButton
                  text={`Продолжить как ${userType === "physical" ? "физическое лицо" : "юридическое лицо"}`}
                  onClick={() => setRegisterStep(2)}
                  className="register-submit"
                  arrow={ArrowRight}
                  width="100%"
                />
              </motion.div>
            ) : (
              <motion.div
                key="register-step-2"
                initial={{ opacity: 0, y: 1 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -5 }}
                transition={{ duration: 0.3, ease: "easeOut" }}
              >
                <div className="register-top-row">
                  <button
                    type="button"
                    className="register-back"
                    onClick={() => setRegisterStep(1)}
                  >
                    <ArrowLeft size={13} />
                    Назад к выбору типа
                  </button>

                  <div className="register-user-type-badge">
                    <User size={13} />
                    <span>
                      {userType === "physical"
                        ? "Физическое лицо"
                        : "Юридическое лицо"}
                    </span>
                  </div>
                </div>

                <div className="register-card__grid">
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
                  <label className="register-field ">
                    <Input
                      label={
                        userType === "juridical"
                          ? "Отчество"
                          : "Отчество (необязательно)"
                      }
                      required={userType === "juridical"}
                      value={form.middleName}
                      onChange={(value) =>
                        setForm((prev) => ({ ...prev, middleName: value }))
                      }
                      placeholder="Введите отчество"
                      invalid={attemptedSubmit && !fieldOk.middleName}
                      leadingIcon={<User size={14} />}
                    />
                  </label>
                   <label className="register-field">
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

                  {userType === "juridical" ? (
                    <>
                      
                      <div className="register-field register-field--full">
                        <SelectDropdown
                          label="Тип организации"
                          required
                          value={juridicalKind}
                          options={[
                            { value: "", label: "Выберите тип организации" },
                            { value: "too", label: "ТОО" },
                            { value: "ip", label: "ИП" },
                          ]}
                          onChange={(value) =>
                            setJuridicalKind(value as JuridicalKind)
                          }
                          ariaLabel="Тип юридического лица"
                          leadingIcon={<Building2 size={14} />}
                        />
                      </div>
                      {juridicalKind === "too" ? (
                        <label className="register-field register-field--full">
                          <Input
                            label="БИН"
                            required
                            value={form.businessIdNumber ?? ""}
                            onChange={(value) =>
                              setForm((prev) => ({
                                ...prev,
                                businessIdNumber: value.replace(/\D/g, "").slice(0, 12),
                              }))
                            }
                            placeholder="123456789012"
                            invalid={attemptedSubmit && !fieldOk.businessIdNumber}
                            leadingIcon={<Building2 size={14} />}
                          />
                        </label>
                      ) : juridicalKind === "ip" ? (
                        <label className="register-field register-field--full">
                          <Input
                            label="ИИН"
                            required
                            value={form.individualIdNumber ?? ""}
                            onChange={(value) =>
                              setForm((prev) => ({
                                ...prev,
                                individualIdNumber: value.replace(/\D/g, "").slice(0, 12),
                              }))
                            }
                            placeholder="987654321098"
                            invalid={attemptedSubmit && !fieldOk.individualIdNumber}
                            leadingIcon={<User size={14} />}
                          />
                        </label>
                        
                      ) : null}
                          <label className="register-field register-field--full">
                            <Input
                              label="Название организации / Название ИП"
                              required
                              value={form.organizationName ?? ""}
                              onChange={(value) =>
                                setForm((prev) => ({
                                  ...prev,
                                  organizationName: value,
                                }))
                              }
                              placeholder="ООО «Пример» или ИП Пример П.П."
                              invalid={attemptedSubmit && !fieldOk.organizationName}
                              leadingIcon={<Building2 size={14} />}
                            />
                          </label>
                    </>
                  ) : null}
                  <label className="register-field register-field--full">
                    <Input
                      label="Электронная почта"
                      required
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
                  {/* <label className="register-field">
                    <Input
                      label="Дата рождения"
                      required
                      type="date"
                      value={form.birthDate}
                      onChange={(value) =>
                        setForm((prev) => ({ ...prev, birthDate: value }))
                      }
                      leadingIcon={<Calendar size={14} />}
                    />
                  </label> */}
                  {/* DEV: для юрлица поле пола не нужно */}
                  {userType === "physical" ? (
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
                  ) : null}
                 

                  <div className="register-field">
                    <ComboboxComponent
                      items={countries}
                      label="Выберите страну"
                      placeholder="Страна"
                      invalid={attemptedSubmit && !fieldOk.countryCode}
                      getKey={(item) => item.value}
                      getValue={(item) => item.label}
                      onChange={(key, value) =>
                        setForm((prev) => ({
                          ...prev,
                          countryCode: key,
                          city: "",
                        }))
                      }
                      leadingIcon={<MapPin size={14} />}
                    />
                  </div>
                  <div className="register-field">
                    <ComboboxComponent
                      items={cities}
                      label="Выберите город"
                      placeholder="Город"
                      invalid={attemptedSubmit && !fieldOk.city}
                      getKey={(item) => item.value}
                      getValue={(item) => item.label}
                      onChange={(value) =>
                        setForm((prev) => ({ ...prev, city: value }))
                      }
                      leadingIcon={<MapPin size={14} />}
                    />
                  </div>
                  {/* DEV: для юрлица пароль не нужен — вход после проверки админом */}
                  {userType === "physical" ? (
                    <>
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
                              {showPassword ? (
                                <EyeOff size={14} />
                              ) : (
                                <Eye size={14} />
                              )}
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
                              onClick={() =>
                                setShowConfirmPassword((prev) => !prev)
                              }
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
                    </>
                  ) : null}
                </div>

                {/* DEV: для юрлица согласие с условиями не нужно */}
                {userType === "physical" ? (
                  <label className="register-check">
                    <Checkbox
                      checked={agreeTerms}
                      onCheckedChange={(checked) =>
                        setAgreeTerms(checked === true)
                      }
                      aria-label="Принять условия использования"
                    />
                    <span>
                      Я принимаю <Link href="/terms">Условия использования</Link>
                    </span>
                  </label>
                ) : null}

                {error ? (
                  <div className="register-alert" role="alert">
                    {error}
                  </div>
                ) : null}

                <PrimaryArrowButton
                  text={userType === "juridical" ? "Отправить заявку" : "Создать аккаунт"}
                  onClick={handleRegister}
                  className="register-submit"
                  arrow={ArrowRight}
                  width="100%"
                />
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
