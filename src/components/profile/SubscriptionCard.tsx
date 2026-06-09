"use client";

import Link from "next/link";
import { Crown } from "lucide-react";
import InfoCard from "@/components/card/InfoCard";
import type { Subscription, User } from "@/types/user";
import { formatDateTime } from "@/utils/formatDate";
import "@/styles/profile/SubscriptionCard.css";

type Props = {
  subscription?: Subscription | null;
  userType?: User["type"];
};

const STATUS_LABEL: Record<Subscription["status"], string> = {
  trialing: "Пробный период",
  active: "Активна",
  expired: "Истекла",
  cancelled: "Отменена",
};

function getSubscriptionDurationLine(subscription?: Subscription | null): string {
  if (!subscription) return "Статус подписчика активен";

  if (subscription.status === "trialing") {
    const trialEnd = subscription.trialEndsAt ?? subscription.expiresAt;
    if (trialEnd) return `Пробный период до ${formatDateTime(trialEnd)}`;
    return "Пробный период активен";
  }

  if (subscription.expiresAt) {
    return `Подписка действует до ${formatDateTime(subscription.expiresAt)}`;
  }

  return "Бессрочный доступ организатора";
}

function getSubscriberHint(subscription?: Subscription | null): string {
  if (subscription?.status === "trialing") {
    return "В пробном периоде доступны создание клубов, турниров и объявлений.";
  }
  return "Доступ к созданию клубов, турниров и объявлений открыт.";
}

function getBadgeLabel(
  userType: User["type"] | undefined,
  status: Subscription["status"] | undefined,
  isSubscriber: boolean,
): string | null {
  if (isSubscriber) {
    if (userType === "juridical") return "Подписчик";
    if (status) return STATUS_LABEL[status];
    return "Активна";
  }
  if (status) return STATUS_LABEL[status];
  return null;
}

export default function SubscriptionCard({ subscription, userType }: Props) {
  const isActive = subscription?.isActive ?? false;
  const status = subscription?.status;
  const isSubscriber = userType === "juridical" || isActive;
  const badgeLabel = getBadgeLabel(userType, status, isSubscriber);

  return (
    <InfoCard
      className="subscription-card"
      title={
        <span className="player-profile__summary-head">
          <span className="player-profile__summary-title subscription-card__title">
            <Crown className="subscription-card__icon" aria-hidden />
            Подписка
          </span>
          {badgeLabel ? (
            <span
              className={`subscription-card__badge subscription-card__badge--${isSubscriber ? "active" : "inactive"}`}
            >
              {badgeLabel}
            </span>
          ) : null}
        </span>
      }
    >
      {isSubscriber ? (
        <div className="subscription-card__body">
          {subscription?.organizationName ? (
            <p className="subscription-card__org">{subscription.organizationName}</p>
          ) : null}
          <p className="subscription-card__line">{getSubscriptionDurationLine(subscription)}</p>
          {typeof subscription?.daysLeft === "number" ? (
            <p className="subscription-card__days">
              Осталось дней: <strong>{subscription.daysLeft}</strong>
            </p>
          ) : null}
          <p className="subscription-card__hint">{getSubscriberHint(subscription)}</p>
        </div>
      ) : (
        <div className="subscription-card__body">
          <p className="subscription-card__line">
            {status === "expired" || status === "cancelled"
              ? "Подписка неактивна. Возможности организатора закрыты."
              : "Подписка не оформлена."}
          </p>
          <p className="subscription-card__hint">
            Оформите подписку, чтобы создавать клубы, турниры и объявления.
            Первые 14 дней — бесплатно.
          </p>
          <Link href="/profile/subscription" className="subscription-card__cta">
            {status === "expired" || status === "cancelled"
              ? "Продлить подписку"
              : "Оформить подписку"}
          </Link>
        </div>
      )}
    </InfoCard>
  );
}
