"use client";

import Image from "next/image";
import { QrCode } from "lucide-react";
import PrimaryButton from "@/components/button/PrimaryButton";
import { toApiAssetUrl } from "@/lib/apiAsset";
import type { SubscriptionPaymentInfo } from "@/types/subscription";
import { formatSubscriptionAmount } from "@/utils/organizerAccess";
import "@/styles/profile/SubscriptionPaymentPanel.css";

type Props = {
  paymentInfo: SubscriptionPaymentInfo;
  variant: "initial" | "renewal" | "rejected" | "upgrade";
  canMarkPaid: boolean;
  isSubmitting?: boolean;
  onMarkPaid: () => void;
};

export default function SubscriptionPaymentPanel({
  paymentInfo,
  variant,
  canMarkPaid,
  isSubmitting = false,
  onMarkPaid,
}: Props) {
  const amountLabel = formatSubscriptionAmount(paymentInfo.amount, paymentInfo.currency);
  const qrImageSrc = toApiAssetUrl(paymentInfo.qrImageUrl);
  const hasQr = Boolean(qrImageSrc);

  const title =
    variant === "renewal"
      ? "Продление подписки"
      : variant === "upgrade"
        ? "Подключение платной подписки"
        : variant === "rejected"
          ? "Оплата не подтверждена"
          : "Оплата подписки";

  const lead =
    variant === "renewal"
      ? "Подписка истекла. Оплатите по QR-коду — администратор проверит перевод во внешнем сервисе."
      : variant === "upgrade"
        ? "Данные организации уже проверены. Оплатите по QR-коду — оплаченный месяц добавится к оставшемуся пробному периоду."
        : variant === "rejected"
          ? "Администратор не нашёл оплату. Повторите перевод по QR-коду и нажмите «Я оплатил»."
          : "Данные одобрены. Оплатите подписку по QR-коду в приложении банка или Kaspi.";

  return (
    <div className="subscription-payment-panel">
      <h2 className="subscription-payment-panel__title">{title}</h2>
      <p className="subscription-payment-panel__lead">{lead}</p>

      <div className="subscription-payment-panel__price-block">
        <span className="subscription-payment-panel__price-label">Сумма</span>
        <span className="subscription-payment-panel__price-value">{amountLabel}</span>
        <span className="subscription-payment-panel__price-period">
          за {paymentInfo.periodLabel}
        </span>
      </div>

      <div className="subscription-payment-panel__qr-wrap">
        {hasQr ? (
          <Image
            src={qrImageSrc}
            alt="QR-код для оплаты подписки"
            width={768}
            height={768}
            className="subscription-payment-panel__qr-image"
            unoptimized
          />
        ) : (
          <div className="subscription-payment-panel__qr-placeholder" aria-hidden>
            <QrCode size={64} strokeWidth={1.25} />
            <p className="subscription-payment-panel__qr-placeholder-title">QR-код не настроен</p>
          </div>
        )}
      </div>

      {paymentInfo.instructions ? (
        <p className="subscription-payment-panel__instructions">{paymentInfo.instructions}</p>
      ) : null}

      <p className="subscription-payment-panel__note">
        Оплата проходит вне сайта. После перевода нажмите «Я оплатил» — администратор проверит
        поступление и откроет доступ.
      </p>

      {canMarkPaid ? (
        <PrimaryButton
          text={isSubmitting ? "Отправка..." : "Я оплатил"}
          onClick={onMarkPaid}
          disabled={isSubmitting}
          className="subscription-payment-panel__cta"
        />
      ) : null}
    </div>
  );
}
