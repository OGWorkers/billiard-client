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
import { clubService } from "@/services/clubService";
import type { ClubListItem } from "@/types/club";
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  // Calendar,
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
    organizationCode: "",
    organizationType: undefined,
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

  const [clubs, setClubs] = useState<ClubListItem[]>([]);
  const [selectedClubId, setSelectedClubId] = useState<string>("");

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

  useEffect(() => {
    const loadClubs = async () => {
      try {
        const data = await clubService.getAll(); // Метод для получения всех клубов
        setClubs(data);
      } catch (error) {
        console.error("Failed to load clubs", error);
      }
    };
    loadClubs();
  }, []);

  const fieldOk = useMemo(
    () => ({
      firstName: form.firstName.trim().length > 0,
      lastName: form.lastName.trim().length > 0,
      middleName:
        userType === "juridical"
          ? (form.middleName ?? "").trim().length > 0
          : true,
      organizationName:
        userType === "juridical"
          ? (form.organizationName ?? "").trim().length > 0
          : true,
      organizationCode:
        userType === "juridical"
          ? /^\d{12}$/.test((form.organizationCode ?? "").trim())
          : true,
      organizationType:
        userType === "juridical"
          ? form.organizationType === "too" || form.organizationType === "ip"
          : true,
      juridicalKind:
        userType === "juridical"
          ? juridicalKind === "too" || juridicalKind === "ip"
          : true,
      email: userType === "juridical" ? isValidEmail(form.email) : isValidEmail(form.email) || !form.email,
      gender: form.gender === "male" || form.gender === "female",
      phone: isValidContactPhone(form.phone),
      countryCode: form.countryCode.trim().length > 0,
      city: form.city.trim().length > 0,
      password: form.password.length >= 6,
      confirmPassword:
        confirmPassword.length > 0 && form.password === confirmPassword,
      agreeTerms: userType === "physical" ? agreeTerms : true,
    }),
    [form, confirmPassword, agreeTerms, userType, juridicalKind],
  );

  const getRegisterValidationMessage = useCallback((): string => {
    if (!fieldOk.firstName) return "Введите имя.";
    if (!fieldOk.lastName) return "Введите фамилию.";
    if (!fieldOk.middleName)
      return "Для юридического лица отчество обязательно.";
    if (!fieldOk.organizationName)
      return "Укажите название организации или ИП.";
    if (!fieldOk.juridicalKind) return "Выберите тип организации.";
    if (!fieldOk.organizationCode) return "БИН/ИИН должен содержать 12 цифр.";
    if (!fieldOk.organizationType) return "Выберите тип организации (ТОО или ИП).";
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
    () =>
      JSON.stringify({
        form,
        confirmPassword,
        agreeTerms,
        userType,
        juridicalKind,
        registerStep,
        selectedClubId,
      }),
    [
      form,
      confirmPassword,
      agreeTerms,
      userType,
      juridicalKind,
      registerStep,
      selectedClubId,
    ],
  );

  /** Сообщение по полям обновляется при вводе, не «застревает» после первой отправки */
  const clientValidationMessage = useMemo(() => {
    if (!attemptedSubmit) return null;
    if (Object.values(fieldOk).every((value) => value)) return null;
    return getRegisterValidationMessage();
  }, [attemptedSubmit, fieldOk, getRegisterValidationMessage]);

  const serverErrorVisible =
    serverError !== null && serverErrorAtFingerprint === registerFingerprint;

  const registerAlertMessage =
    (serverErrorVisible ? serverError : null) ?? clientValidationMessage;

  const clubItems = [
    { value: "none", label: "Не являюсь руководителем клуба" },
    { value: "not_found", label: "Моего клуба нет в списке" },
    ...clubs.map((club) => ({
      value: club.id.toString(),
      label: club.name,
    })),
  ];

  const handleRegister = async () => {
    let fingerprintAtSubmit = registerFingerprint;
    try {
      setServerError(null);
      setServerErrorAtFingerprint(null);
      setAttemptedSubmit(true);

      // Валидация формы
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

      // Формирование payload в зависимости от типа пользователя
      const payload: RegisterRequest = {
        firstName: form.firstName,
        lastName: form.lastName,
        middleName: form.middleName || undefined,
        birthDate: form.birthDate || undefined,
        userType: form.userType,
        email: form.email,
        phone: form.phone,
        city: form.city,
        countryCode: form.countryCode,
        password: form.password,
        gender: form.gender, // Gender обязателен для всех типов пользователей
        // Клуб: на бэке принимаются clubId или club, число или строка с числом
        clubId:
          selectedClubId && selectedClubId !== "none" && selectedClubId !== "not_found"
            ? selectedClubId
            : undefined,
      };

      // Добавляем поля только для юридического лица
      if (userType === "juridical") {
        payload.organizationName = form.organizationName;
        payload.organizationCode = form.organizationCode;
        payload.organizationType = form.organizationType;
      }
      
      // Gender обязателен для всех типов пользователей
      payload.gender = form.gender;

      console.log("Register payload:", payload);

      // Вызов API
      await authService.register(payload);

      // Автоматический логин после успешной регистрации
      await login(form.phone, form.password);

      showToast({
        variant: "success",
        title: userType === "juridical" ? "Заявка отправлена" : "Готово",
        message: userType === "juridical"
          ? "Данные юрлица переданы. Когда заявку примут, откроется полный доступ."
          : "Аккаунт создан, вы вошли в систему.",
      });

      // Перенаправление в профиль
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

  const userTypeCapabilities =
    userType === "physical"
      ? [
        "Рейтинг и запись на турниры",
        "Профиль и уведомления",
        "Клубы и карта площадок",
        "Статистика в личном кабинете",
      ]
      : [
        "Карточка клуба и филиалы",
        "Создание и ведение турниров",
        "Заявки и состав участников",
        "Анонсы и рассылки по площадке",
      ];

  const handleUserTypeChange = (type: "physical" | "juridical") => {
    setUserType(type);
    setJuridicalKind("");

    setForm((prev) => ({
      ...prev,
      userType: type,
      organizationName: "",
      organizationCode: "",
      organizationType: undefined,
      gender: prev.gender,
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
          <p className="register-showcase__kicker">Новый аккаунт</p>
          <h2>
            Регистрация <span>на платформе</span>
          </h2>
          <p className="register-showcase__desc">
            Игрок указывает контакты, город и пароль: так вы попадёте в рейтинг,
            сможете подавать заходы на турниры и привязать клуб, если он уже в
            каталоге.
          </p>
          <p className="register-showcase__desc">
            Юрлицу нужен БИН/ИИН и реквизиты: это сценарий для клуба или
            организатора — после проверки открываются инструменты турниров и
            площадки.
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
              <h1 className="register-card__title">
                {registerStep === 1 ? "Тип аккаунта" : "Данные для входа"}
              </h1>
              <p className="register-card__subtitle">
                {registerStep === 1
                  ? "Игрок или организация — разные поля ниже"
                  : "Телефон понадобится для входа, как в форме логина"}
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
                    className={`register-user-type-card ${userType === "physical" ? "is-active" : ""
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
                        Участие в турнирах и рейтинге
                      </p>
                    </div>
                  </button>

                  <button
                    type="button"
                    className={`register-user-type-card ${userType === "juridical" ? "is-active" : ""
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
                        ТОО, ИП или юрлицо клуба
                      </p>
                    </div>
                  </button>
                </div>

                <div className="register-capabilities">
                  <p className="register-capabilities__title">
                    {userType === "physical"
                      ? "Что будет в кабинете"
                      : "Что откроется организации"}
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
                  text={
                    userType === "physical"
                      ? "Дальше — контакты игрока"
                      : "Дальше — реквизиты организации"
                  }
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
                  {userType === "physical" ? (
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
                  ) : (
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
                  )}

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
                          onChange={(value) => {
                            const kind = value as JuridicalKind;
                            setJuridicalKind(kind);
                            setForm((prev) => ({
                              ...prev,
                              organizationType:
                                kind === "too" || kind === "ip"
                                  ? kind
                                  : undefined,
                            }));
                          }}
                          ariaLabel="Тип юридического лица"
                          leadingIcon={<Building2 size={14} />}
                          invalid={attemptedSubmit && !fieldOk.juridicalKind}
                        />
                      </div>
                      {juridicalKind === "too" ? (
                        <label className="register-field register-field--full">
                          <Input
                            label="БИН"
                            required
                            value={form.organizationCode ?? ""}
                            onChange={(value) =>
                              setForm((prev) => ({
                                ...prev,
                                organizationCode: value
                                  .replace(/\D/g, "")
                                  .slice(0, 12),
                                organizationType: "too",
                              }))
                            }
                            placeholder="123456789012"
                            invalid={
                              attemptedSubmit && !fieldOk.organizationCode
                            }
                            leadingIcon={<Building2 size={14} />}
                          />
                        </label>
                      ) : juridicalKind === "ip" ? (
                        <label className="register-field register-field--full">
                          <Input
                            label="ИИН"
                            required
                            value={form.organizationCode ?? ""}
                            onChange={(value) =>
                              setForm((prev) => ({
                                ...prev,
                                organizationCode: value
                                  .replace(/\D/g, "")
                                  .slice(0, 12),
                                organizationType: "ip",
                              }))
                            }
                            placeholder="987654321098"
                            invalid={
                              attemptedSubmit && !fieldOk.organizationCode
                            }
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
                      <label className="register-field register-field--full">
                        <ComboboxComponent
                          items={clubItems}
                          label="Выберите клуб руководителем которого вы являетесь (при его наличии)"
                          value={selectedClubId}
                          placeholder="Клуб"
                          getKey={(item) => item.value}
                          getValue={(item) => item.label}
                          onChange={(key) => setSelectedClubId(key)}
                          leadingIcon={<MapPin size={14} />}
                        />
                      </label>
                    </>
                  ) : null}
                  {userType === "juridical" ? (
                    <>
                      <label className="register-field">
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
                    </>
                  ) : (
                    <>
                      <label className="register-field register-field--full">
                        <Input
                          label="Электронная почта (необязательная)"
                          required={false}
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
                    </>
                  )}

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
                      Я принимаю{" "}
                      <Link href="/terms">Условия использования</Link>
                    </span>
                  </label>
                ) : null}

                {registerAlertMessage ? (
                  <div
                    className="auth-alert auth-alert--error"
                    role="alert"
                  >
                    {registerAlertMessage}
                  </div>
                ) : null}

                <PrimaryArrowButton
                  text={
                    userType === "juridical"
                      ? "Отправить заявку"
                      : "Создать аккаунт"
                  }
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
