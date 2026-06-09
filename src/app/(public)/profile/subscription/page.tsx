"use client";

import { Crown, CheckCircle2 } from "lucide-react";
import PrimaryButton from "@/components/button/PrimaryButton";
import ProfileLegalStatusPanel from "@/components/profile/ProfileLegalStatusPanel";
import AppSectionBandFresh from "@/components/layout/AppSectionBandFresh";
import { useRequireAuth } from "@/hooks/useRequireAuth";
import { useSubscriptionForm } from "@/hooks/useSubscriptionForm";

import "@/app/(public)/profile/profile.css";
import "@/app/(public)/profile/update/profile-update.css";
import "@/app/(public)/register/register.css";
import "@/styles/profile/SubscriptionPage.css";

function SubscriptionFormSkeleton() {
  return (
    <div className="subscription-page__card" aria-hidden>
      <div className="subscription-skeleton__benefits">
        {Array.from({ length: 4 }).map((_, i) => (
          <span key={i} className="subscription-skeleton subscription-skeleton__chip" />
        ))}
      </div>
      <span className="subscription-skeleton subscription-skeleton__hint" />
      <div className="subscription-skeleton__grid">
        {Array.from({ length: 8 }).map((_, i) => (
          <span key={i} className="subscription-skeleton subscription-skeleton__field" />
        ))}
      </div>
      <div className="subscription-skeleton__actions">
        <span className="subscription-skeleton subscription-skeleton__btn" />
        <span className="subscription-skeleton subscription-skeleton__btn" />
      </div>
    </div>
  );
}

export default function SubscriptionPage() {
  const { user, initialized, isAuthorized } = useRequireAuth();
  const vm = useSubscriptionForm();

  const alreadyActive = user?.subscription?.isActive ?? false;

  return (
    <main className="page-shell">
      <div className="page-shell__wrap max-w w-full">
        <AppSectionBandFresh
          type="subscription"
          title="Подписка организатора"
          greenTitle="Доступ организатора"
          icon={Crown}
          breadcrumbItems={[
            { label: "Главная", href: "/" },
            { label: "Профиль", href: "/profile" },
            { label: "Подписка" },
          ]}
        />

        {!initialized ? (
          <SubscriptionFormSkeleton />
        ) : !isAuthorized ? null : alreadyActive ? (
          <div className="subscription-page__card subscription-page__notice">
            <CheckCircle2 size={18} className="subscription-page__notice-icon" />
            <div>
              <p className="subscription-page__notice-title">
                Подписка уже активна
              </p>
              <p className="subscription-page__notice-text">
                Возможности организатора открыты. Управлять статусом можно в профиле.
              </p>
            </div>
          </div>
        ) : vm.submitted ? (
          <div className="subscription-page__card subscription-page__success">
            <div className="subscription-page__success-icon" aria-hidden>
              <CheckCircle2 size={40} />
            </div>
            <span className="subscription-page__success-badge">На проверке</span>
            <h2 className="subscription-page__success-title">Заявка отправлена</h2>
            <p className="subscription-page__success-lead">
              Данные организации переданы администратору. После одобрения вам
              откроется пробный период на 14 дней.
            </p>
            <ol className="subscription-page__success-steps">
              <li className="subscription-page__success-step subscription-page__success-step--done">
                <span className="subscription-page__success-step-num">1</span>
                <span className="subscription-page__success-step-text">Заявка принята</span>
              </li>
              <li className="subscription-page__success-step subscription-page__success-step--current">
                <span className="subscription-page__success-step-num">2</span>
                <span className="subscription-page__success-step-text">
                  Проверка администратором
                </span>
              </li>
              <li className="subscription-page__success-step">
                <span className="subscription-page__success-step-num">3</span>
                <span className="subscription-page__success-step-text">
                  Пробный период 14 дней
                </span>
              </li>
            </ol>
            <PrimaryButton
              href="/profile"
              text="Вернуться в профиль"
              className="subscription-page__success-btn"
            />
          </div>
        ) : (
          <div className="subscription-page__card">
            <div className="subscription-page__benefits">
              {[
                "Создание и ведение турниров",
                "Карточка клуба и филиалы",
                "Объявления по площадке",
                "14 дней бесплатно при оформлении",
              ].map((item) => (
                <div key={item} className="subscription-page__benefit">
                  <CheckCircle2 size={14} />
                  <span>{item}</span>
                </div>
              ))}
            </div>

            <p className="subscription-page__form-hint">
              Укажите данные организации — заявка уйдёт на проверку администратору.
            </p>

            <ProfileLegalStatusPanel
              form={vm.form}
              onPatchForm={vm.patchForm}
              onOrganizationTypeChange={vm.onOrganizationTypeChange}
              onCountryChange={vm.onCountryChange}
              legalCountryCode={vm.countryCode}
              legalCountries={vm.countries}
              legalCities={vm.cities}
              countriesLoading={vm.countriesLoading}
              countriesError={vm.countriesError}
              citiesLoading={vm.citiesLoading}
              citiesError={vm.citiesError}
              clubItems={vm.clubItems}
              clubsLoading={vm.clubsLoading}
              clubsError={vm.clubsError}
              selectedClubId={vm.selectedClubId}
              onClubChange={vm.setSelectedClubId}
              onSubmit={vm.submit}
              onCancel={vm.cancel}
              isSubmitting={vm.isSubmitting}
            />
          </div>
        )}
      </div>
    </main>
  );
}
