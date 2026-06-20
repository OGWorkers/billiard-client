"use client";

import { Suspense, useMemo } from "react";
import { useSearchParams } from "next/navigation";
import { Crown, CheckCircle2, Clock3 } from "lucide-react";
import PrimaryButton from "@/components/button/PrimaryButton";
import ProfileLegalStatusPanel from "@/components/profile/ProfileLegalStatusPanel";
import SubscriptionPaymentPanel from "@/components/profile/SubscriptionPaymentPanel";
import SubscriptionStatusSteps from "@/components/profile/SubscriptionStatusSteps";
import AppSectionBandFresh from "@/components/layout/AppSectionBandFresh";
import { useRequireAuth } from "@/hooks/useRequireAuth";
import { useSubscriptionForm } from "@/hooks/useSubscriptionForm";
import { useSubscriptionPageState } from "@/hooks/useSubscriptionPageState";
import { useToast } from "@/components/toast/ToastProvider";
import { getUserErrorMessage } from "@/utils/userError";
import SubscriptionCard from "@/components/profile/SubscriptionCard";

import "@/app/(public)/profile/profile.css";
import "@/app/(public)/profile/update/profile-update.css";
import "@/app/(public)/register/register.css";
import "@/styles/profile/SubscriptionPage.css";
import "@/styles/profile/SubscriptionPaymentPanel.css";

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

function SubscriptionPageContent() {
  const searchParams = useSearchParams();
  const requestedPlan = useMemo(() => {
    const plan = searchParams.get("plan");
    return plan === "trial" || plan === "paid" ? plan : null;
  }, [searchParams]);

  const { showToast } = useToast();
  const { user, initialized, isAuthorized } = useRequireAuth();
  const vm = useSubscriptionForm();
  const pageState = useSubscriptionPageState(user, vm.submitted, requestedPlan);
  const applicationPlan = pageState.details?.applicationPlan ?? (vm.plan || null);

  const handleMarkPaid = async () => {
    try {
      await pageState.markPaid();
      showToast({
        variant: "success",
        title: "Заявка отправлена",
        message: "Оплата передана на проверку администратору.",
      });
    } catch (err) {
      showToast({
        variant: "error",
        title: "Ошибка",
        message: getUserErrorMessage(err, "Не удалось отправить подтверждение оплаты."),
      });
    }
  };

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
                : "Данные организации переданы администратору. После одобрения откроется оплата по QR-коду."}
            </p>
            <SubscriptionStatusSteps view={pageState.view} plan={applicationPlan} />
            <PrimaryButton
              href="/profile"
              text="Вернуться в профиль"
              className="subscription-page__success-btn"
            />
          </div>
        );

      case "awaiting_payment":
        return (
          <div className="subscription-page__card subscription-page__card--payment">
            <SubscriptionPaymentPanel
              paymentInfo={pageState.paymentInfo}
              variant="initial"
              canMarkPaid={pageState.details?.canMarkPaid ?? true}
              isSubmitting={pageState.markingPaid}
              onMarkPaid={() => void handleMarkPaid()}
            />
          </div>
        );

      case "payment_pending":
        return (
          <div className="subscription-page__card subscription-page__success">
            <div className="subscription-page__success-icon" aria-hidden>
              <Clock3 size={40} />
            </div>
            <span className="subscription-page__success-badge">Проверка оплаты</span>
            <h2 className="subscription-page__success-title">Оплата на проверке</h2>
            <p className="subscription-page__success-lead">
              Администратор проверит перевод во внешнем сервисе и подтвердит подписку. Обычно это
              занимает до одного рабочего дня.
            </p>
            <SubscriptionStatusSteps view={pageState.view} />
            <PrimaryButton
              href="/profile"
              text="Вернуться в профиль"
              className="subscription-page__success-btn"
            />
          </div>
        );

      case "payment_rejected":
        return (
          <div className="subscription-page__card subscription-page__card--payment">
            <SubscriptionPaymentPanel
              paymentInfo={pageState.paymentInfo}
              variant="rejected"
              canMarkPaid={pageState.details?.canMarkPaid ?? true}
              isSubmitting={pageState.markingPaid}
              onMarkPaid={() => void handleMarkPaid()}
            />
          </div>
        );

      case "renewal":
        return (
          <div className="subscription-page__card subscription-page__card--payment">
            <SubscriptionPaymentPanel
              paymentInfo={pageState.paymentInfo}
              variant="renewal"
              canMarkPaid={pageState.details?.canMarkPaid ?? true}
              isSubmitting={pageState.markingPaid}
              onMarkPaid={() => void handleMarkPaid()}
            />
          </div>
        );

      case "upgrade":
        return (
          <div className="subscription-page__card subscription-page__card--payment">
            <SubscriptionPaymentPanel
              paymentInfo={pageState.paymentInfo}
              variant="upgrade"
              canMarkPaid={pageState.details?.canMarkPaid ?? true}
              isSubmitting={pageState.markingPaid}
              onMarkPaid={() => void handleMarkPaid()}
            />
          </div>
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
              Укажите данные организации — заявка уйдёт на проверку администратору.{" "}
              {vm.plan === "trial"
                ? "После одобрения пробный период активируется автоматически, без оплаты."
                : vm.plan === "paid"
                  ? "После одобрения данных нужно будет оплатить подписку по QR-коду."
                  : "Выберите способ оформления выше."}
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
              plan={vm.plan}
              onPlanChange={(value) => vm.setPlan(value as "trial" | "paid")}
              trialAvailable={vm.trialAvailable}
              canSubmit={vm.canSubmit}
              onSubmit={vm.submit}
              onCancel={vm.cancel}
              isSubmitting={vm.isSubmitting}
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
