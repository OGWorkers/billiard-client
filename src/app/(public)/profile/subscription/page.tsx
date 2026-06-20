"use client";

import { Suspense, useMemo } from "react";
import { useSearchParams } from "next/navigation";
import { Crown, CheckCircle2, Clock3, CreditCard } from "lucide-react";
import PrimaryButton from "@/components/button/PrimaryButton";
import ProfileLegalStatusPanel from "@/components/profile/ProfileLegalStatusPanel";
import SubscriptionStatusSteps from "@/components/profile/SubscriptionStatusSteps";
import AppSectionBandFresh from "@/components/layout/AppSectionBandFresh";
import { useRequireAuth } from "@/hooks/useRequireAuth";
import { useSubscriptionForm } from "@/hooks/useSubscriptionForm";
import { useSubscriptionPageState } from "@/hooks/useSubscriptionPageState";
import SubscriptionCard from "@/components/profile/SubscriptionCard";

import "@/app/(public)/profile/profile.css";
import "@/app/(public)/profile/update/profile-update.css";
import "@/app/(public)/register/register.css";
import "@/styles/profile/SubscriptionPage.css";
import "@/styles/profile/SubscriptionPaymentPanel.css";

const PAYMENT_ROUTE = "/profile/subscription/payment";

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

function PaymentCta({ title, lead }: { title: string; lead: string }) {
  return (
    <div className="subscription-page__card subscription-page__success">
      <div className="subscription-page__success-icon" aria-hidden>
        <CreditCard size={40} />
      </div>
      <h2 className="subscription-page__success-title">{title}</h2>
      <p className="subscription-page__success-lead">{lead}</p>
      <PrimaryButton
        href={PAYMENT_ROUTE}
        text="Перейти к оплате"
        className="subscription-page__success-btn"
      />
    </div>
  );
}

function SubscriptionPageContent() {
  const searchParams = useSearchParams();
  const requestedPlan = useMemo(() => {
    const plan = searchParams.get("plan");
    return plan === "trial" || plan === "paid" ? plan : null;
  }, [searchParams]);

  const { user, initialized, isAuthorized } = useRequireAuth();
  const vm = useSubscriptionForm();
  const pageState = useSubscriptionPageState(user, false, requestedPlan);
  const applicationPlan = pageState.details?.applicationPlan ?? null;

  const renderContent = () => {
    if (!initialized || pageState.loading) {
      return <SubscriptionFormSkeleton />;
    }

    if (!isAuthorized || !user) return null;

    switch (pageState.view) {
      case "active":
        return (
          <div className="subscription-page__card">
            <div className="subscription-page__notice subscription-page__notice--inline">
              <CheckCircle2 size={18} className="subscription-page__notice-icon" />
              <div>
                <p className="subscription-page__notice-title">Подписка активна</p>
                <p className="subscription-page__notice-text">
                  Возможности организатора открыты. Статус и срок отображаются ниже.
                </p>
              </div>
            </div>
            <div className="subscription-page__embedded-card">
              <SubscriptionCard
                subscription={pageState.displaySubscription}
                userType={user.type}
              />
            </div>
          </div>
        );

      case "pending_review":
        return (
          <div className="subscription-page__card subscription-page__success">
            <div className="subscription-page__success-icon" aria-hidden>
              <Clock3 size={40} />
            </div>
            <span className="subscription-page__success-badge">На проверке</span>
            <h2 className="subscription-page__success-title">Заявка отправлена</h2>
            <p className="subscription-page__success-lead">
              {applicationPlan === "trial"
                ? "Данные организации переданы администратору. После одобрения пробный период активируется автоматически — без оплаты."
                : "Данные организации переданы администратору. Дождитесь решения по заявке."}
            </p>
            <SubscriptionStatusSteps view={pageState.view} plan={applicationPlan} />
            <PrimaryButton
              href="/profile"
              text="Вернуться в профиль"
              className="subscription-page__success-btn"
            />
          </div>
        );

      case "payment_pending":
        return (
          <div className="subscription-page__card subscription-page__success">
            <div className="subscription-page__success-icon" aria-hidden>
              <Clock3 size={40} />
            </div>
            <span className="subscription-page__success-badge">Проверка</span>
            <h2 className="subscription-page__success-title">Заявка и оплата на проверке</h2>
            <p className="subscription-page__success-lead">
              Администратор проверит данные организации и поступление оплаты, затем подтвердит
              подписку. Обычно это занимает до одного рабочего дня.
            </p>
            <SubscriptionStatusSteps view={pageState.view} />
            <PrimaryButton
              href="/profile"
              text="Вернуться в профиль"
              className="subscription-page__success-btn"
            />
          </div>
        );

      case "awaiting_payment":
        return (
          <PaymentCta
            title="Оплата подписки"
            lead="Данные одобрены. Перейдите к оплате по QR-коду, чтобы активировать подписку организатора."
          />
        );

      case "payment_rejected":
        return (
          <PaymentCta
            title="Оплата не подтверждена"
            lead="Администратор не нашёл оплату. Перейдите к оплате и повторите перевод по QR-коду."
          />
        );

      case "renewal":
        return (
          <PaymentCta
            title="Продление подписки"
            lead="Подписка истекла. Перейдите к оплате по QR-коду, чтобы продлить доступ организатора."
          />
        );

      case "upgrade":
        return (
          <PaymentCta
            title="Подключение платной подписки"
            lead="Перейдите к оплате по QR-коду — оплаченный месяц добавится к оставшемуся пробному периоду."
          />
        );

      case "application_form":
      default:
        return (
          <div className="subscription-page__card">
            <div className="subscription-page__benefits">
              {[
                "Создание и ведение турниров",
                "Карточка клуба и филиалы",
                "Объявления по площадке",
                "14 дней бесплатно в пробном периоде",
              ].map((item) => (
                <div key={item} className="subscription-page__benefit">
                  <CheckCircle2 size={14} />
                  <span>{item}</span>
                </div>
              ))}
            </div>

            <p className="subscription-page__form-hint">
              Укажите данные организации и перейдите к оплате — там можно выбрать пробный период
              или оплату по QR-коду.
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
              canSubmit={vm.canProceed}
              submitLabel="Перейти к оплате"
              onSubmit={vm.proceedToPayment}
              onCancel={vm.cancel}
              isSubmitting={false}
            />
          </div>
        );
    }
  };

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

        {renderContent()}
      </div>
    </main>
  );
}

export default function SubscriptionPage() {
  return (
    <Suspense fallback={<SubscriptionFormSkeleton />}>
      <SubscriptionPageContent />
    </Suspense>
  );
}
