"use client";

import { useMemo, useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import AppBreadcrumbs from "@/components/layout/AppBreadcrumbs";
import "@/styles/layout/AppSectionBand.css";
import ProfileEditorForm from "@/components/profile/ProfileEditorForm";
import Input from "@/components/form/InputComponent";
import SelectDropdown from "@/components/form/SelectDropdown";
import PrimaryIconButton from "@/components/button/PrimaryIconButton";
import ComboboxComponent from "@/components/form/ComboboxComponent";
import { useRequireAuth } from "@/hooks/useRequireAuth";
import { useUserAuth } from "@/hooks/useUserAuth";
import AuthRequiredState from "@/components/feedback/AuthRequiredState";
import { userService } from "@/services/userService";
import { authService } from "@/services/authService";
import { api } from "@/lib/api";
import { Building2, KeyRound, PencilLine, SendHorizontal, User, X, MapPin } from "lucide-react";
import type {
  JuridicalApplicationRequest,
  UserMeSettings,
  UserUpdateRequest,
} from "@/types/user";
import ProfileContactsVisibilityCard from "@/components/profile/ProfileContactsVisibilityCard";
import { useToast } from "@/components/toast/ToastProvider";
import { getUserErrorMessage } from "@/utils/userError";
import { isValidEmail } from "@/utils/email";
import { isValidContactPhone } from "@/utils/contactPhone";
import { clubService } from "@/services/clubService";
import { geoService } from "@/services/geoService";
import { uploadService } from "@/services/uploadService";
import { toApiAssetUrl } from "@/lib/apiAsset";
import type { ClubListItem } from "@/types/club";
import "../profile.css";
import "./profile-update.css";

// function toInputDate(value?: string): string {
//   if (!value) return "";
//   const isoPart = value.match(/^\d{4}-\d{2}-\d{2}/)?.[0];
//   if (isoPart) return isoPart;
//   const parsed = new Date(value);
//   if (Number.isNaN(parsed.getTime())) return "";
//   return parsed.toISOString().slice(0, 10);
// }

function ProfileUpdateSkeleton() {
  return (
    <div className="profile-update-page__skeleton" aria-hidden>
      <div className="profile-update-page__skeleton-breadcrumbs" />
      <div className="profile-update-page__skeleton-hero">
        <div className="profile-update-page__skeleton-title" />
        <div className="profile-update-page__skeleton-lead" />
      </div>
      <div className="profile-update-page__skeleton-card">
        <div className="profile-editor-form__grid register-card__grid">
          <div className="profile-editor-form__field">
            <span className="profile-update-page__skeleton-label" />
            <div className="profile-update-page__skeleton-control" />
          </div>
          <div className="profile-editor-form__field">
            <span className="profile-update-page__skeleton-label" />
            <div className="profile-update-page__skeleton-control" />
          </div>
          <div className="profile-editor-form__field">
            <span className="profile-update-page__skeleton-label" />
            <div className="profile-update-page__skeleton-control" />
          </div>
          <div className="profile-editor-form__field">
            <span className="profile-update-page__skeleton-label" />
            <div className="profile-update-page__skeleton-control" />
          </div>
          <div className="profile-editor-form__field profile-editor-form__field--full">
            <span className="profile-update-page__skeleton-label" />
            <div className="profile-update-page__skeleton-control" />
          </div>
          <div className="profile-editor-form__field">
            <span className="profile-update-page__skeleton-label" />
            <div className="profile-update-page__skeleton-control" />
          </div>
          <div className="profile-editor-form__field">
            <span className="profile-update-page__skeleton-label" />
            <div className="profile-update-page__skeleton-control" />
          </div>
          <div className="profile-editor-form__field">
            <span className="profile-update-page__skeleton-label" />
            <div className="profile-update-page__skeleton-control" />
          </div>
          <div className="profile-editor-form__field">
            <span className="profile-update-page__skeleton-label" />
            <div className="profile-update-page__skeleton-control" />
          </div>
          <div className="profile-editor-form__field profile-editor-form__field--full">
            <span className="profile-update-page__skeleton-label" />
            <div className="profile-update-page__skeleton-control" />
          </div>
        </div>

        <div className="profile-editor-form__actions">
          <span className="profile-update-page__skeleton-button" />
          <span className="profile-update-page__skeleton-button" />
        </div>
      </div>
    </div>
  );
}

export default function ProfileUpdatePage() {
  const router = useRouter();
  const { user, initialized, isAuthorized } = useRequireAuth();
  const { setUser } = useUserAuth();
  const { showToast } = useToast();

  const [status, setStatus] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLegalStatusRequestMode, setIsLegalStatusRequestMode] = useState(false);
  const [uploadedPhotoDataUrl, setUploadedPhotoDataUrl] = useState<string | null>(null);
  const [passwordForm, setPasswordForm] = useState({
    oldPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [isPasswordSubmitting, setIsPasswordSubmitting] = useState(false);
  const [legalStatusForm, setLegalStatusForm] = useState({
    firstName: "",
    lastName: "",
    middleName: "",
    email: "",
    phone: "",
    gender: "",
    city: "",
    photoUrl: "",
    organizationName: "",
    organizationType: "",
    bin: "",
    iin: "",
  });
  const genderOptions = [
    { value: "", label: "Выберите" },
    { value: "male", label: "Мужской" },
    { value: "female", label: "Женский" },
  ];

  const [clubs, setClubs] = useState<ClubListItem[]>([]);
  const [selectedClubId, setSelectedClubId] = useState<string>("");

  const [legalCountryCode, setLegalCountryCode] = useState("");
  const [legalCountries, setLegalCountries] = useState<
    { value: string; label: string }[]
  >([]);
  const [legalCities, setLegalCities] = useState<{ value: string; label: string }[]>(
    [],
  );

  const [meSettings, setMeSettings] = useState<UserMeSettings | null>(null);
  const [privacySaving, setPrivacySaving] = useState<
    "showEmail" | "showPhoneNumber" | null
  >(null);

  // Лог при загрузке данных пользователя из хука
  useEffect(() => {
    if (initialized && user) {
    }
  }, [user, initialized]);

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

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      try {
        const data = await geoService.getCountries();
        if (!cancelled) {
          setLegalCountries(
            data.map((c) => ({ value: c.code, label: c.name })),
          );
        }
      } catch (e) {
        console.error("Failed to load countries", e);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!legalCountryCode) {
      setLegalCities([]);
      return;
    }
    let cancelled = false;
    void (async () => {
      try {
        const data = await geoService.getCities(legalCountryCode);
        if (!cancelled) {
          setLegalCities(
            data.map((city) => ({ value: city, label: city })),
          );
        }
      } catch (e) {
        console.error(e);
        if (!cancelled) setLegalCities([]);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [legalCountryCode]);

  useEffect(() => {
    if (!isLegalStatusRequestMode || !user || legalCountries.length === 0) return;
    const raw = (user.country ?? "").trim();
    const lower = raw.toLowerCase();
    const matched =
      legalCountries.find((c) => c.label.trim().toLowerCase() === lower) ??
      legalCountries.find((c) => c.value.trim().toLowerCase() === lower);
    setLegalCountryCode(matched?.value ?? "");
  }, [isLegalStatusRequestMode, user, legalCountries]);

  useEffect(() => {
    if (!isAuthorized || !user) return;
    let cancelled = false;
    void (async () => {
      try {
        const settings = await userService.getMeSettings();
        if (!cancelled) setMeSettings(settings);
      } catch {
        if (!cancelled) setMeSettings(null);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [isAuthorized, user?.id]);

  const initialData = useMemo<UserUpdateRequest>(
    () => {
      const data = {
        firstName: user?.firstName ?? "",
        lastName: user?.lastName ?? "",
        middleName: user?.middleName ?? "",
        email: meSettings?.email ?? user?.email ?? "",
        phone: meSettings?.phone ?? user?.phone ?? "",
        gender: user?.gender ?? "",
        country: user?.country ?? "",
        city: user?.city ?? "",
        photoUrl: user?.photoUrl ?? "",
      };
      return data;
    },
    [user, meSettings],
  );

  const handlePrivacyToggle = async (
    field: "showEmail" | "showPhoneNumber",
    checked: boolean,
  ) => {
    if (!meSettings) return;
    setPrivacySaving(field);
    try {
      const updated =
        field === "showEmail"
          ? await userService.patchMeSettings({ showEmail: checked })
          : await userService.patchMeSettings({ showPhoneNumber: checked });
      setMeSettings(updated);
      const refreshed = await authService.me();
      setUser(refreshed);
      showToast({
        variant: "success",
        title: "Настройки контактов обновлены",
        message:
          field === "showEmail"
            ? checked
              ? "Email будет виден в публичном профиле."
              : "Email скрыт из публичного профиля."
            : checked
              ? "Телефон будет виден в публичном профиле."
              : "Телефон скрыт из публичного профиля.",
      });
    } catch (err: unknown) {
      showToast({
        variant: "error",
        title: "Не удалось сохранить",
        message: getUserErrorMessage(
          err,
          "Проверьте подключение и попробуйте снова.",
        ),
      });
    } finally {
      setPrivacySaving(null);
    }
  };

  const clubItems = [
    { value: "none", label: "Не являюсь руководителем клуба" },
    { value: "not_found", label: "Моего клуба нет в списке" },
    ...clubs.map((club) => ({
      value: club.id.toString(),
      label: club.name,
    })),
  ];
  const handleSave = async (payload: UserUpdateRequest) => {

    setStatus(null);
    setSaveError(null);
    setIsSubmitting(true);

    try {
      const avatarUrl = uploadedPhotoDataUrl
        ? (await uploadService.resolveImageSourcesToUrls("users", [uploadedPhotoDataUrl]))[0]
        : payload.photoUrl;

      const savePayload: UserUpdateRequest = {
        ...payload,
        photoUrl: avatarUrl,
      };
      const updatedUser = await userService.updateMe(savePayload);

      setUser(updatedUser);
      try {
        const settings = await userService.getMeSettings();
        setMeSettings(settings);
      } catch {
        /* контакты в форме уже из последнего известного состояния */
      }
      setStatus("Профиль успешно сохранён.");
      showToast({
        variant: "success",
        title: "Профиль обновлен",
        message: "Изменения успешно сохранены.",
      });

      setTimeout(() => {
        router.push("/profile");
      }, 1000);

    } catch (err: unknown) {
      const message = getUserErrorMessage(
        err,
        "Не удалось сохранить профиль. Проверьте поля формы и попробуйте снова.",
      );
      setSaveError(message);
      showToast({
        variant: "error",
        title: "Не удалось сохранить профиль",
        message,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const canSubmitPassword =
    passwordForm.oldPassword.trim().length > 0 &&
    passwordForm.newPassword.trim().length >= 8 &&
    passwordForm.newPassword === passwordForm.confirmPassword;

  const handleChangePassword = async () => {
    setPasswordError(null);
    if (passwordForm.oldPassword.trim().length === 0) {
      setPasswordError("Введите текущий пароль.");
      return;
    }
    if (passwordForm.newPassword.trim().length < 8) {
      setPasswordError("Новый пароль должен содержать минимум 8 символов.");
      return;
    }
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setPasswordError("Подтверждение пароля не совпадает.");
      return;
    }

    setIsPasswordSubmitting(true);
    try {
      await authService.changePass({
        oldPassword: passwordForm.oldPassword,
        newPassword: passwordForm.newPassword,
      });
      setPasswordForm({
        oldPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
      showToast({
        variant: "success",
        title: "Пароль обновлен",
        message: "Новый пароль успешно сохранен.",
      });
    } catch (err: unknown) {
      const message = getUserErrorMessage(
        err,
        "Не удалось изменить пароль. Проверьте текущий пароль и попробуйте снова.",
      );
      setPasswordError(message);
      showToast({
        variant: "error",
        title: "Ошибка смены пароля",
        message,
      });
    } finally {
      setIsPasswordSubmitting(false);
    }
  };

  const canSubmitLegalStatusRequest =
    legalStatusForm.firstName.trim().length > 0 &&
    legalStatusForm.lastName.trim().length > 0 &&
    (legalStatusForm.email.trim() === "" || isValidEmail(legalStatusForm.email)) &&
    isValidContactPhone(legalStatusForm.phone) &&
    (legalStatusForm.gender === "male" || legalStatusForm.gender === "female") &&
    legalCountryCode.trim().length > 0 &&
    legalStatusForm.city.trim().length > 0 &&
    legalStatusForm.organizationName.trim().length > 0 &&
    (legalStatusForm.organizationType === "too" || legalStatusForm.organizationType === "ip") &&
    (legalStatusForm.organizationType === "too"
      ? /^\d{12}$/.test(legalStatusForm.bin)
      : /^\d{12}$/.test(legalStatusForm.iin));

  useEffect(() => {
    if (!isLegalStatusRequestMode || !user) return;
    setLegalStatusForm({
      firstName: user.firstName ?? "",
      lastName: user.lastName ?? "",
      middleName: user.middleName ?? "",
      email: meSettings?.email ?? user.email ?? "",
      phone: meSettings?.phone ?? user.phone ?? "",
      gender: user.gender ?? "",
      city: user.city ?? "",
      photoUrl: user.photoUrl ?? "",
      organizationName: "",
      organizationType: "",
      bin: "",
      iin: "",
    });
  }, [isLegalStatusRequestMode, user, meSettings]);

  const handleSubmitLegalStatusRequest = async () => {
    setStatus(null);
    setSaveError(null);
    setIsSubmitting(true);
    try {
      if (!canSubmitLegalStatusRequest) {
        setSaveError("Заполните поля формы для юридического лица корректно.");
        return;
      }
      const organizationCode =
        legalStatusForm.organizationType === "too"
          ? legalStatusForm.bin.trim()
          : legalStatusForm.iin.trim();

      const clubIdParsed =
        selectedClubId &&
        selectedClubId !== "none" &&
        selectedClubId !== "not_found" &&
        /^\d+$/.test(selectedClubId)
          ? Number(selectedClubId)
          : undefined;

      const body: JuridicalApplicationRequest = {
        organizationName: legalStatusForm.organizationName.trim(),
        organizationType: legalStatusForm.organizationType as "too" | "ip",
        organizationCode,
        firstName: legalStatusForm.firstName.trim(),
        lastName: legalStatusForm.lastName.trim(),
        middleName: legalStatusForm.middleName.trim(),
        email: legalStatusForm.email.trim(),
        phone: legalStatusForm.phone.trim(),
        gender: legalStatusForm.gender,
        city: legalStatusForm.city.trim(),
        countryCode: legalCountryCode.trim(),
        ...(clubIdParsed !== undefined ? { clubId: clubIdParsed } : {}),
      };

      await api.post("/users/me/application", body);

      setStatus("Заявка на изменение статуса отправлена на проверку.");
      showToast({
        variant: "success",
        title: "Заявка отправлена",
        message: "Заявка на смену статуса на юридическое лицо передана на проверку.",
      });
      setIsLegalStatusRequestMode(false);
    } catch (err: unknown) {
      const message = getUserErrorMessage(
        err,
        "Не удалось отправить заявку на смену статуса.",
      );
      setSaveError(message);
      showToast({
        variant: "error",
        title: "Ошибка отправки заявки",
        message,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!initialized) {
    return (
      <main className="page-shell profile-update-page">
        <div className="page-shell__wrap max-w w-full">
          <ProfileUpdateSkeleton />
        </div>
      </main>
    );
  }

  if (!isAuthorized) {
    return <AuthRequiredState initialized={initialized} />;
  }

  return (
    <main className="page-shell profile-update-page">
      <div className="page-shell__wrap max-w w-full">
        <section className="app-section-band profile-update-page__band">
          <div className="app-section-band__bg" />
          <div className="app-section-band__container profile-update-page__band-container">
            <AppBreadcrumbs
              className="profile-update-page__breadcrumbs"
              ariaLabel="Навигация по редактированию профиля"
            />
            <div className="profile-update-page__hero">
              <div className="profile-update-page__hero-copy">
                <span className="app-section-band__subtitle">
                  <PencilLine size={18} />
                  Настройки профиля
                </span>
                <h1 className="profile-update-page__title">Редактирование профиля</h1>
                <p className="profile-update-page__lead">
                  Обновите личные данные, чтобы профиль, контакты и информация игрока отображались актуально.
                </p>
              </div>
              {user?.type === "physical" ? (
                <PrimaryIconButton
                  text={isLegalStatusRequestMode ? "Обычная форма" : "Статус юрлица"}
                  icon={Building2}
                  onClick={() => setIsLegalStatusRequestMode((prev) => !prev)}
                  className="profile-update-page__hero-action"
                />
              ) : null}
            </div>
          </div>
        </section>

        <section className="profile-update-page__card">
          {!isLegalStatusRequestMode ? (
            <div className="profile-update-page__settings-stack">
            <div className="profile-update-page__dashboard-grid">
              <article className="profile-update-page__settings-card">
                <header className="profile-update-page__card-head">
                  <h2 className="profile-update-page__card-title">Общая информация</h2>
                  <p className="profile-update-page__card-subtitle">
                    Личные, контактные и профильные данные
                  </p>
                </header>

                <div className="profile-update-page__avatar-row">
                  <div className="profile-update-page__avatar-preview-wrap">
                    {uploadedPhotoDataUrl || user?.photoUrl?.trim() ? (
                      <Image
                        className="profile-update-page__avatar-preview"
                        src={toApiAssetUrl(uploadedPhotoDataUrl || user?.photoUrl?.trim() || "")}
                        alt="Фото профиля"
                        width={200}
                        height={200}
                        unoptimized // Важно для работы с Data URL (Base64)
                      />
                    ) : (
                      <Image
                        className="profile-update-page__avatar-preview"
                        src={`https://picsum.photos/seed/avatar-${(user?.id ?? 0) + 1}/200/200`}
                        alt="Фото профиля"
                        width={200}
                        height={200}
                        unoptimized
                      />
                    )}
                  </div>
                  <label className="profile-update-page__upload-field">
                    Загрузить новое фото
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(event) => {
                        const file = event.target.files?.[0];
                        if (!file) return;
                        const reader = new FileReader();
                        reader.onload = () => {
                          const result = typeof reader.result === "string" ? reader.result : null;
                          setUploadedPhotoDataUrl(result);
                        };
                        reader.readAsDataURL(file);
                      }}
                    />
                  </label>
                </div>

                <ProfileEditorForm
                  initialData={initialData}
                  userType={user?.type ?? "physical"}
                  key={`${user?.id ?? "guest"}-${meSettings ? "me" : "load"}`}
                  submitText={isSubmitting ? "Сохранение..." : "Сохранить изменения"}
                  onSubmit={handleSave}
                  externalError={saveError}
                  showCancelButton
                  cancelText="Отмена"
                  onCancel={() => router.push("/profile")}
                  submitButtonClassName="profile-update-page__btn"
                  onValidationError={(message) =>
                    showToast({
                      variant: "error",
                      title: "Проверьте форму профиля",
                      message,
                    })
                  }
                />
              </article>

              <article className="profile-update-page__settings-card profile-update-page__settings-card--security">
                <header className="profile-update-page__card-head">
                  <h2 className="profile-update-page__card-title">Безопасность</h2>
                  <p className="profile-update-page__card-subtitle">
                    Обновите пароль, чтобы защитить аккаунт
                  </p>
                </header>
                <div className="profile-editor-form__grid register-card__grid profile-update-page__security-grid">
                  <label className="profile-editor-form__field register-field">
                    <Input
                      label="Текущий пароль"
                      required
                      type="password"
                      value={passwordForm.oldPassword}
                      onChange={(value) =>
                        setPasswordForm((prev) => ({ ...prev, oldPassword: value }))
                      }
                      placeholder="Введите текущий пароль"
                      leadingIcon={<KeyRound size={14} />}
                    />
                    <span className="error-text"></span>
                  </label>
                  <label className="profile-editor-form__field register-field">
                    <Input
                      label="Новый пароль"
                      required
                      type="password"
                      value={passwordForm.newPassword}
                      onChange={(value) =>
                        setPasswordForm((prev) => ({ ...prev, newPassword: value }))
                      }
                      placeholder="Минимум 8 символов"
                      leadingIcon={<KeyRound size={14} />}
                    />
                    <span className="error-text"></span>
                  </label>
                  <label className="profile-editor-form__field profile-editor-form__field--full register-field">
                    <Input
                      label="Подтверждение нового пароля"
                      required
                      type="password"
                      value={passwordForm.confirmPassword}
                      onChange={(value) =>
                        setPasswordForm((prev) => ({ ...prev, confirmPassword: value }))
                      }
                      placeholder="Повторите новый пароль"
                      leadingIcon={<KeyRound size={14} />}
                    />
                    <span className="error-text"></span>
                  </label>
                </div>
                {passwordError ? (
                  <div className="auth-alert auth-alert--error profile-editor-form__alert" role="alert">
                    {passwordError}
                  </div>
                ) : null}
                <div className="profile-editor-form__actions profile-editor-form__actions--single">
                  <PrimaryIconButton
                    text={isPasswordSubmitting ? "Обновление..." : "Обновить пароль"}
                    icon={KeyRound}
                    onClick={handleChangePassword}
                    disabled={isPasswordSubmitting || !canSubmitPassword}
                    className="profile-update-page__btn"
                  />
                </div>
              </article>
            </div>

            <ProfileContactsVisibilityCard
              settings={meSettings}
              privacySaving={privacySaving}
              onToggle={(field, checked) => void handlePrivacyToggle(field, checked)}
            />
            </div>
          ) : (
            <>
              <div className="profile-editor-form__grid register-card__grid">
                <label className="profile-editor-form__field register-field">
                  <Input
                    label="Имя"
                    required
                    value={legalStatusForm.firstName}
                    onChange={(value) =>
                      setLegalStatusForm((prev) => ({ ...prev, firstName: value }))
                    }
                    placeholder="Введите имя"
                    leadingIcon={<User size={14} />}
                  />
                </label>
                <label className="profile-editor-form__field register-field">
                  <Input
                    label="Фамилия"
                    required
                    value={legalStatusForm.lastName}
                    onChange={(value) =>
                      setLegalStatusForm((prev) => ({ ...prev, lastName: value }))
                    }
                    placeholder="Введите фамилию"
                    leadingIcon={<User size={14} />}
                  />
                </label>
                <label className="profile-editor-form__field register-field">
                  <Input
                    label="Отчество"
                    required
                    value={legalStatusForm.middleName}
                    onChange={(value) =>
                      setLegalStatusForm((prev) => ({ ...prev, middleName: value }))
                    }
                    placeholder="Введите отчество"
                    leadingIcon={<User size={14} />}
                  />
                </label>
                <label className="profile-editor-form__field register-field">
                  <Input
                    label="Электронная почта"
                    required
                    type="email"
                    value={legalStatusForm.email}
                    onChange={(value) =>
                      setLegalStatusForm((prev) => ({ ...prev, email: value }))
                    }
                    placeholder="Введите почту"
                    leadingIcon={<User size={14} />}
                  />
                </label>
                <div className="profile-editor-form__field register-field">
                  <SelectDropdown
                    label="Пол"
                    required
                    value={legalStatusForm.gender}
                    options={genderOptions}
                    onChange={(value) =>
                      setLegalStatusForm((prev) => ({ ...prev, gender: value }))
                    }
                    ariaLabel="Пол"
                    leadingIcon={<User size={14} />}
                  />
                </div>
                <label className="profile-editor-form__field register-field">
                  <Input
                    label="Номер телефона"
                    required
                    type="tel"
                    value={legalStatusForm.phone}
                    onChange={(value) =>
                      setLegalStatusForm((prev) => ({ ...prev, phone: value }))
                    }
                    placeholder="+7 000 000-00-00"
                    leadingIcon={<User size={14} />}
                  />
                </label>
                <div className="profile-editor-form__field register-field">
                  <ComboboxComponent
                    items={legalCountries}
                    label="Страна"
                    required
                    value={legalCountryCode}
                    placeholder="Страна"
                    getKey={(item) => item.value}
                    getValue={(item) => item.label}
                    onChange={(key) => {
                      setLegalCountryCode(key);
                      setLegalStatusForm((prev) => ({ ...prev, city: "" }));
                    }}
                    leadingIcon={<MapPin size={14} />}
                  />
                </div>
                <div className="profile-editor-form__field register-field">
                  <ComboboxComponent
                    items={legalCities}
                    label="Город"
                    required
                    value={legalStatusForm.city}
                    placeholder="Город"
                    getKey={(item) => item.value}
                    getValue={(item) => item.label}
                    onChange={(key) =>
                      setLegalStatusForm((prev) => ({ ...prev, city: key }))
                    }
                    leadingIcon={<MapPin size={14} />}
                  />
                </div>
                <div className="profile-editor-form__field profile-editor-form__field--full register-field">
                  <SelectDropdown
                    label="Тип организации"
                    required
                    value={legalStatusForm.organizationType}
                    options={[
                      { value: "", label: "Выберите тип организации" },
                      { value: "too", label: "ТОО" },
                      { value: "ip", label: "ИП" },
                    ]}
                    onChange={(value) =>
                      setLegalStatusForm((prev) => ({
                        ...prev,
                        organizationType: value,
                        bin: "",
                        iin: "",
                      }))
                    }
                    ariaLabel="Тип организации"
                    leadingIcon={<Building2 size={14} />}
                  />
                </div>
                {legalStatusForm.organizationType === "too" ? (
                  <label className="profile-editor-form__field profile-editor-form__field--full register-field">
                    <Input
                      label="БИН"
                      required
                      value={legalStatusForm.bin}
                      onChange={(value) =>
                        setLegalStatusForm((prev) => ({
                          ...prev,
                          bin: value.replace(/\D/g, "").slice(0, 12),
                        }))
                      }
                      placeholder="123456789012"
                      leadingIcon={<Building2 size={14} />}
                    />
                  </label>
                ) : null}
                {legalStatusForm.organizationType === "ip" ? (
                  <label className="profile-editor-form__field profile-editor-form__field--full register-field">
                    <Input
                      label="ИИН"
                      required
                      value={legalStatusForm.iin}
                      onChange={(value) =>
                        setLegalStatusForm((prev) => ({
                          ...prev,
                          iin: value.replace(/\D/g, "").slice(0, 12),
                        }))
                      }
                      placeholder="987654321098"
                      leadingIcon={<User size={14} />}
                    />
                  </label>
                ) : null}
                <label className="profile-editor-form__field profile-editor-form__field--full register-field">
                  <Input
                    label="Название организации / Название ИП"
                    required
                    value={legalStatusForm.organizationName}
                    onChange={(value) =>
                      setLegalStatusForm((prev) => ({ ...prev, organizationName: value }))
                    }
                    placeholder="ООО «Пример» или ИП Пример П.П."
                    leadingIcon={<Building2 size={14} />}
                  />
                </label>
                <label className="profile-editor-form__field profile-editor-form__field--full register-field">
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




              </div>
              <div className="profile-editor-form__actions">
                <PrimaryIconButton
                  text="Отмена"
                  icon={X}
                  onClick={() => setIsLegalStatusRequestMode(false)}
                  className="profile-update-page__btn"
                />
                <PrimaryIconButton
                  text={isSubmitting ? "Отправка..." : "Отправить на проверку"}
                  icon={SendHorizontal}
                  onClick={handleSubmitLegalStatusRequest}
                  className="profile-update-page__btn"
                  disabled={isSubmitting}
                />
              </div>
            </>
          )}

          {status ? (
            <p className="profile-update-page__status" role="status">
              {status}
            </p>
          ) : null}
        </section>
      </div>
    </main>
  );
}