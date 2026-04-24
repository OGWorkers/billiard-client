"use client";

import { useMemo, useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import AppBreadcrumbs from "@/components/layout/AppBreadcrumbs";
import "@/styles/layout/AppSectionBand.css";
import ProfileEditorForm from "@/components/profile/ProfileEditorForm";
import Input from "@/components/form/InputComponent";
import SelectDropdown from "@/components/form/SelectDropdown";
import PrimaryButton from "@/components/button/PrimaryButton";
import PrimaryIconButton from "@/components/button/PrimaryIconButton";
import { useRequireAuth } from "@/hooks/useRequireAuth";
import { useUserAuth } from "@/hooks/useUserAuth";
import AuthRequiredState from "@/components/feedback/AuthRequiredState";
import { userService } from "@/services/userService";
import { Building2, Calendar, ImageIcon, PencilLine, SendHorizontal, User, X } from "lucide-react";
import type { UserUpdateRequest } from "@/types/user";
import { useToast } from "@/components/toast/ToastProvider";
import { getUserErrorMessage } from "@/utils/userError";
import { isValidEmail } from "@/utils/email";
import { isValidContactPhone } from "@/utils/contactPhone";
import "../profile.css";
import "./profile-update.css";

function toInputDate(value?: string): string {
  if (!value) return "";
  const isoPart = value.match(/^\d{4}-\d{2}-\d{2}/)?.[0];
  if (isoPart) return isoPart;
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return "";
  return parsed.toISOString().slice(0, 10);
}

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
  const [legalStatusForm, setLegalStatusForm] = useState({
    firstName: "",
    lastName: "",
    middleName: "",
    birthDate: "",
    email: "",
    phone: "",
    gender: "",
    country: "",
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

  // Лог при загрузке данных пользователя из хука
  useEffect(() => {
    if (initialized && user) {
    }
  }, [user, initialized]);

  const initialData = useMemo<UserUpdateRequest>(
    () => {
      const data = {
        firstName: user?.firstName ?? "",
        lastName: user?.lastName ?? "",
        middleName: user?.middleName ?? "",
        birthDate: toInputDate(user?.birthDate),
        email: user?.email ?? "",
        phone: user?.phone ?? "",
        gender: user?.gender ?? "",
        country: user?.country ?? "",
        city: user?.city ?? "",
        photoUrl: user?.photoUrl ?? "",
      };
      return data;
    },
    [user],
  );

  const handleSave = async (payload: UserUpdateRequest) => {

    setStatus(null);
    setSaveError(null);
    setIsSubmitting(true); 

    try {
      const updatedUser = await userService.updateMe(payload);

      setUser(updatedUser);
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

  const canSubmitLegalStatusRequest =
    legalStatusForm.firstName.trim().length > 0 &&
    legalStatusForm.lastName.trim().length > 0 &&
    isValidEmail(legalStatusForm.email) &&
    isValidContactPhone(legalStatusForm.phone) &&
    (legalStatusForm.gender === "male" || legalStatusForm.gender === "female") &&
    legalStatusForm.country.trim().length > 0 &&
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
      birthDate: toInputDate(user.birthDate),
      email: user.email ?? "",
      phone: user.phone ?? "",
      gender: user.gender ?? "",
      country: user.country ?? "",
      city: user.city ?? "",
      photoUrl: user.photoUrl ?? "",
      organizationName: "",
      organizationType: "",
      bin: "",
      iin: "",
    });
  }, [isLegalStatusRequestMode, user]);

  const handleSubmitLegalStatusRequest = async () => {
    setStatus(null);
    setSaveError(null);
    setIsSubmitting(true);
    try {
      if (!canSubmitLegalStatusRequest) {
        setSaveError("Заполните поля формы для юридического лица корректно.");
        return;
      }
      setStatus("Заявка на изменение статуса отправлена на проверку.");
      showToast({
        variant: "success",
        title: "Заявка отправлена",
        message: "Заявка на смену статуса на юридическое лицо передана на проверку.",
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
                <PrimaryButton
                  text={isLegalStatusRequestMode ? "Обычная форма" : "Статус юрлица"}
                  onClick={() => setIsLegalStatusRequestMode((prev) => !prev)}
                  className="profile-update-page__hero-action"
                />
              ) : null}
            </div>
          </div>
        </section>

        <section className="profile-update-page__card">
          {!isLegalStatusRequestMode ? (
            <ProfileEditorForm
              initialData={initialData}
              formKey={user?.id ?? "guest"}
              submitText={isSubmitting ? "Сохранение..." : "Сохранить"}
              onSubmit={handleSave}
              externalError={saveError}
              showCancelButton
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
                    label="Дата рождения"
                    type="date"
                    value={legalStatusForm.birthDate}
                    onChange={(value) =>
                      setLegalStatusForm((prev) => ({ ...prev, birthDate: value }))
                    }
                    leadingIcon={<Calendar size={14} />}
                  />
                </label>
                <label className="profile-editor-form__field register-field">
                  <Input
                    label="Отчество (необязательно)"
                    value={legalStatusForm.middleName}
                    onChange={(value) =>
                      setLegalStatusForm((prev) => ({ ...prev, middleName: value }))
                    }
                    placeholder="Введите отчество"
                    leadingIcon={<User size={14} />}
                  />
                </label>
                <label className="profile-editor-form__field profile-editor-form__field--full register-field">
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
                <label className="profile-editor-form__field register-field">
                  <Input
                    label="Страна"
                    required
                    value={legalStatusForm.country}
                    onChange={(value) =>
                      setLegalStatusForm((prev) => ({ ...prev, country: value }))
                    }
                    placeholder="Введите страну"
                    leadingIcon={<User size={14} />}
                  />
                </label>
                <label className="profile-editor-form__field register-field">
                  <Input
                    label="Город"
                    required
                    value={legalStatusForm.city}
                    onChange={(value) =>
                      setLegalStatusForm((prev) => ({ ...prev, city: value }))
                    }
                    placeholder="Введите город"
                    leadingIcon={<User size={14} />}
                  />
                </label>
                <label className="profile-editor-form__field profile-editor-form__field--full register-field">
                  <Input
                    label="URL фотографии (необязательно)"
                    value={legalStatusForm.photoUrl}
                    onChange={(value) =>
                      setLegalStatusForm((prev) => ({ ...prev, photoUrl: value }))
                    }
                    placeholder="https://..."
                    leadingIcon={<ImageIcon size={14} />}
                  />
                </label>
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