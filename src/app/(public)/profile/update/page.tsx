"use client";

import { Suspense } from "react";
import { useRouter } from "next/navigation";
import AppBreadcrumbs from "@/components/layout/AppBreadcrumbs";
import "@/styles/layout/AppSectionBand.css";
import ProfileEditorForm from "@/components/profile/ProfileEditorForm";
import Input from "@/components/form/InputComponent";
import PrimaryIconButton from "@/components/button/PrimaryIconButton";
import { useProfileUpdatePage } from "@/hooks/useProfileUpdatePage";
import AuthRequiredState from "@/components/feedback/AuthRequiredState";
import { Building2, KeyRound, PencilLine } from "lucide-react";
import ProfileContactsVisibilityCard from "@/components/profile/ProfileContactsVisibilityCard";
import { UserAvatar } from "@/components/user/UserAvatar";
import ProfileLegalStatusPanel from "@/components/profile/ProfileLegalStatusPanel";
import ProfileUpdateSkeleton from "@/components/profile/ProfileUpdateSkeleton";
import { formatFullName } from "@/services/profileBodyMapper";
import "../profile.css";
import "./profile-update.css";

const ICON_PASSWORD = <KeyRound size={14} />;

function ProfileUpdatePageContent() {
  const vm = useProfileUpdatePage();
  const router = useRouter();

  if (!vm.initialized) {
    return (
      <main className="page-shell profile-update-page">
        <div className="page-shell__wrap max-w w-full">
          <ProfileUpdateSkeleton />
        </div>
      </main>
    );
  }

  if (!vm.isAuthorized) {
    return <AuthRequiredState initialized={vm.initialized} />;
  }

  if (!vm.user) {
    return (
      <main className="page-shell profile-update-page">
        <div className="page-shell__wrap max-w w-full">
          <section className="profile-update-page__card">
            <p className="profile-update-page__status" role="status">
              Не удалось загрузить данные профиля. Обновите страницу или войдите снова.
            </p>
          </section>
        </div>
      </main>
    );
  }

  const user = vm.user;
  const profileEditBreadcrumbs = [
    { label: "Главная", href: "/" },
    { label: "Профиль", href: "/profile" },
    { label: formatFullName(user) },
    { label: "Редактирование" },
  ];

  return (
    <main className="page-shell profile-update-page">
      <div className="page-shell__wrap max-w w-full">
        <section className="app-section-band profile-update-page__band">
          <div className="app-section-band__bg" />
          <div className="app-section-band__container profile-update-page__band-container">
            <AppBreadcrumbs
              items={profileEditBreadcrumbs}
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
                  Обновите личные данные, чтобы профиль, контакты и информация игрока
                  отображались актуально.
                </p>
              </div>
              {user.type === "physical" ? (
                <PrimaryIconButton
                  text="Оформить подписку"
                  icon={Building2}
                  onClick={() => router.push("/profile/subscription")}
                  className="profile-update-page__hero-action"
                />
              ) : null}
            </div>
          </div>
        </section>

        <section className="profile-update-page__card">
          {!vm.isLegalStatusRequestMode ? (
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
                      <UserAvatar
                        photoUrl={
                          vm.uploadedPhotoDataUrl || user.photoUrl?.trim() || null
                        }
                        alt="Фото профиля"
                        variant="settings"
                      />
                    </div>
                    <label className="profile-update-page__upload-field">
                      Загрузить новое фото
                      <input
                        type="file"
                        accept="image/*"
                        onChange={vm.onPhotoFileChange}
                      />
                    </label>
                  </div>

                  <ProfileEditorForm
                    initialData={vm.initialData}
                    userType={user.type}
                    key={vm.editorFormKey}
                    submitText={
                      vm.isSubmitting ? "Сохранение..." : "Сохранить изменения"
                    }
                    onSubmit={vm.handleSave}
                    externalError={vm.saveError}
                    showCancelButton
                    cancelText="Отмена"
                    onCancel={vm.goToProfile}
                    submitButtonClassName="profile-update-page__btn"
                    onValidationError={vm.onProfileValidationError}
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
                        value={vm.passwordForm.oldPassword}
                        onChange={vm.onOldPasswordChange}
                        placeholder="Введите текущий пароль"
                        leadingIcon={ICON_PASSWORD}
                      />
                      <span className="error-text" />
                    </label>
                    <label className="profile-editor-form__field register-field">
                      <Input
                        label="Новый пароль"
                        required
                        type="password"
                        value={vm.passwordForm.newPassword}
                        onChange={vm.onNewPasswordChange}
                        placeholder="Минимум 8 символов"
                        leadingIcon={ICON_PASSWORD}
                      />
                      <span className="error-text" />
                    </label>
                    <label className="profile-editor-form__field profile-editor-form__field--full register-field">
                      <Input
                        label="Подтверждение нового пароля"
                        required
                        type="password"
                        value={vm.passwordForm.confirmPassword}
                        onChange={(value) =>
                          vm.onPasswordFieldChange("confirmPassword", value)
                        }
                        placeholder="Повторите новый пароль"
                        leadingIcon={ICON_PASSWORD}
                      />
                      <span className="error-text" />
                    </label>
                  </div>
                  {vm.passwordError ? (
                    <div
                      className="auth-alert auth-alert--error profile-editor-form__alert"
                      role="alert"
                    >
                      {vm.passwordError}
                    </div>
                  ) : null}
                  <div className="profile-editor-form__actions profile-editor-form__actions--single">
                    <PrimaryIconButton
                      text={
                        vm.isPasswordSubmitting
                          ? "Обновление..."
                          : "Обновить пароль"
                      }
                      icon={KeyRound}
                      onClick={vm.handleChangePassword}
                      disabled={
                        vm.isPasswordSubmitting || !vm.canSubmitPassword
                      }
                      className="profile-update-page__btn"
                    />
                  </div>
                </article>
              </div>

              <ProfileContactsVisibilityCard
                settings={vm.meSettings}
                privacySaving={vm.privacySaving}
                onToggle={vm.handlePrivacyToggle}
                loadError={vm.meSettingsError}
              />
            </div>
          ) : (
            <ProfileLegalStatusPanel
              form={vm.legalStatusForm}
              onPatchForm={vm.patchLegalForm}
              onOrganizationTypeChange={vm.onLegalOrganizationTypeChange}
              onCountryChange={vm.onLegalCountryChange}
              legalCountryCode={vm.legalCountryCode}
              legalCountries={vm.legalCountries}
              legalCities={vm.legalCities}
              countriesLoading={vm.countriesLoading}
              countriesError={vm.countriesError}
              citiesLoading={vm.citiesLoading}
              citiesError={vm.citiesError}
              clubItems={vm.clubItems}
              clubsLoading={vm.clubsLoading}
              clubsError={vm.clubsError}
              selectedClubId={vm.selectedClubId}
              onClubChange={vm.setSelectedClubId}
              onSubmit={vm.handleSubmitLegalStatusRequest}
              onCancel={vm.exitLegalMode}
              isSubmitting={vm.isSubmitting}
            />
          )}

          {vm.saveError && vm.isLegalStatusRequestMode ? (
            <div className="auth-alert auth-alert--error profile-editor-form__alert" role="alert">
              {vm.saveError}
            </div>
          ) : null}

          {vm.status ? (
            <p className="profile-update-page__status" role="status">
              {vm.status}
            </p>
          ) : null}
        </section>
      </div>
    </main>
  );
}

export default function ProfileUpdatePage() {
  return (
    <Suspense
      fallback={
        <main className="page-shell profile-update-page">
          <div className="page-shell__wrap max-w w-full">
            <ProfileUpdateSkeleton />
          </div>
        </main>
      }
    >
      <ProfileUpdatePageContent />
    </Suspense>
  );
}
