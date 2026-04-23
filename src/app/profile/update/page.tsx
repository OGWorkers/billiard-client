"use client";

import { useMemo, useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import AppBreadcrumbs from "@/components/layout/AppBreadcrumbs";
import "@/styles/layout/AppSectionBand.css";
import ProfileEditorForm from "@/components/profile/ProfileEditorForm";
import { useRequireAuth } from "@/hooks/useRequireAuth";
import { useUserAuth } from "@/hooks/useUserAuth";
import AuthRequiredState from "@/components/feedback/AuthRequiredState";
import { userService } from "@/services/userService";
import { PencilLine } from "lucide-react";
import type { UserUpdateRequest } from "@/types/user";
import { useToast } from "@/components/toast/ToastProvider";
import { getUserErrorMessage } from "@/utils/userError";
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
            </div>
          </div>
        </section>

        <section className="profile-update-page__card">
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