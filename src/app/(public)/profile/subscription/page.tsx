"use client";

import Link from "next/link";
import { Crown, CheckCircle2 } from "lucide-react";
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
          <div className="subscription-page__card subscription-page__notice">
            <CheckCircle2 size={18} className="subscription-page__notice-icon" />
            <div>
              <p className="subscription-page__notice-title">Заявка отправлена</p>
              <p className="subscription-page__notice-text">
                Заявка на подписку передана на проверку администратору. После
                одобрения откроется пробный период на 14 дней.
              </p>
              <Link href="/profile" className="subscription-page__notice-link">
                Вернуться в профиль
              </Link>
            </div>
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
