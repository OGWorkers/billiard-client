"use client";

import { useEffect } from "react";
import Image from "next/image";
import { Crown, CheckCircle2, QrCode, Gift, X } from "lucide-react";
import AppSectionBandFresh from "@/components/layout/AppSectionBandFresh";
import Input from "@/components/form/InputComponent";
import SelectDropdown from "@/components/form/SelectDropdown";
import PrimaryButton from "@/components/button/PrimaryButton";
import PrimaryIconButton from "@/components/button/PrimaryIconButton";
import { useSubscriptionPaymentForm } from "@/hooks/useSubscriptionPaymentForm";
import { formatSubscriptionAmount } from "@/utils/organizerAccess";

import "@/app/(public)/profile/profile.css";
import "@/app/(public)/profile/update/profile-update.css";
import "@/styles/profile/SubscriptionPage.css";
import "@/styles/profile/SubscriptionPaymentPanel.css";

const TRIAL_BENEFITS = [
  "14 дней полного доступа организатора бесплатно",
  "Создание и ведение турниров",
  "Карточка клуба и филиалы",
  "Объявления по площадке",
];

function PaymentPageSkeleton() {
  return (
    <div className="subscription-page__card" aria-hidden>
      <span className="subscription-skeleton subscription-skeleton__hint" />
      <div className="subscription-skeleton__grid">
        {Array.from({ length: 3 }).map((_, i) => (
          <span key={i} className="subscription-skeleton subscription-skeleton__field" />
        ))}
      </div>
    </div>
  );
}

export default function SubscriptionPaymentPage() {
  const vm = useSubscriptionPaymentForm();

  useEffect(() => {
    if (!vm.loading && vm.isAuthorized && vm.mode === "none") {
      vm.back();
    }
  }, [vm.loading, vm.isAuthorized, vm.mode, vm]);

  const renderBody = () => {
    if (vm.loading) return <PaymentPageSkeleton />;
    if (!vm.isAuthorized || !vm.user) return null;
    if (vm.mode === "none") return <PaymentPageSkeleton />;

    const amountLabel = formatSubscriptionAmount(
      vm.paymentInfo.amount,
      vm.paymentInfo.currency,
    );

    return (
      <div className="subscription-page__card subscription-page__card--payment">
        <div className="profile-editor-form__grid register-card__grid subscription-payment__method">
          {vm.mode === "new" ? (
            <div className="profile-editor-form__field profile-editor-form__field--full register-field">
              <SelectDropdown
                label="Способ оформления"
                required
                value={vm.plan}
                options={[
                  {
                    value: "trial",
                    label: "Пробный период — 14 дней бесплатно",
                    disabled: !vm.trialAvailable,
                  },
                  { value: "paid", label: "Оплата по QR Kaspi" },
                ]}
                onChange={(value) => vm.setPlan(value as "trial" | "paid")}
                ariaLabel="Способ оформления подписки"
                leadingIcon={<QrCode size={14} />}
              />
              {!vm.trialAvailable ? (
                <p className="profile-contacts-card__loading">
                  Пробный период доступен только при первом оформлении подписки.
                </p>
              ) : null}
            </div>
          ) : null}
        </div>

        {vm.effectivePlan === "trial" ? (
          <div className="subscription-payment-panel">
            <div className="subscription-page__success-icon" aria-hidden>
              <Gift size={40} />
            </div>
            <h2 className="subscription-payment-panel__title">Пробный период</h2>
            <p className="subscription-payment-panel__lead">
              Пробный период даёт 14 дней полного доступа организатора без оплаты. После
              отправки заявка уйдёт администратору на проверку данных — после одобрения доступ
              активируется автоматически.
            </p>
            <div className="subscription-page__benefits">
              {TRIAL_BENEFITS.map((item) => (
                <div key={item} className="subscription-page__benefit">
                  <CheckCircle2 size={14} />
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </div>
        ) : null}

        {vm.effectivePlan === "paid" ? (
          <div className="subscription-payment-panel">
            <h2 className="subscription-payment-panel__title">Оплата по QR-коду</h2>
            <p className="subscription-payment-panel__lead">
              Укажите ФИО плательщика — после этого появится QR-код. Оплатите указанную сумму в
              приложении Kaspi или вашего банка и нажмите «Я оплатил».
            </p>

            <div className="subscription-payment-panel__price-block">
              <span className="subscription-payment-panel__price-label">Сумма</span>
              <span className="subscription-payment-panel__price-value">{amountLabel}</span>
              <span className="subscription-payment-panel__price-period">
                за {vm.paymentInfo.periodLabel}
              </span>
            </div>

            <label className="profile-editor-form__field profile-editor-form__field--full register-field">
              <Input
                label="ФИО плательщика"
                required
                value={vm.payerName}
                onChange={vm.setPayerName}
                placeholder="Иванов Иван Иванович"
              />
            </label>

            {vm.showQr ? (
              <div className="subscription-payment-panel__qr-wrap">
                {vm.hasQr ? (
                  <Image
                    src={vm.qrImageSrc}
                    alt="QR-код для оплаты подписки"
                    width={768}
                    height={768}
                    className="subscription-payment-panel__qr-image"
                    unoptimized
                  />
                ) : (
                  <div className="subscription-payment-panel__qr-placeholder" aria-hidden>
                    <QrCode size={64} strokeWidth={1.25} />
                    <p className="subscription-payment-panel__qr-placeholder-title">
                      QR-код не настроен
                    </p>
                  </div>
                )}
              </div>
            ) : null}

            {vm.showQr && vm.paymentInfo.instructions ? (
              <p className="subscription-payment-panel__instructions">
                {vm.paymentInfo.instructions}
              </p>
            ) : null}
          </div>
        ) : null}

        <div className="profile-editor-form__actions">
          <PrimaryIconButton
            text="Назад"
            icon={X}
            onClick={vm.back}
            className="profile-update-page__btn"
          />
          <PrimaryButton
            text={
              vm.isSubmitting
                ? "Отправка..."
                : vm.effectivePlan === "trial"
                  ? "Оформить пробный период"
                  : "Я оплатил"
            }
            onClick={vm.submit}
            disabled={!vm.canSubmit || vm.isSubmitting}
            className="profile-update-page__btn"
          />
        </div>
      </div>
    );
  };

  return (
    <main className="page-shell">
      <div className="page-shell__wrap max-w w-full">
        <AppSectionBandFresh
          type="subscription"
          title="Оплата подписки"
          greenTitle="Доступ организатора"
          icon={Crown}
          breadcrumbItems={[
            { label: "Главная", href: "/" },
            { label: "Профиль", href: "/profile" },
            { label: "Подписка", href: "/profile/subscription" },
            { label: "Оплата" },
          ]}
        />

        {renderBody()}
      </div>
    </main>
  );
}
