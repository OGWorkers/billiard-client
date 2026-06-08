"use client";

import Link from "next/link";
import { Crown } from "lucide-react";
import InfoCard from "@/components/card/InfoCard";
import type { Subscription } from "@/types/user";
import { formatDateTime } from "@/utils/formatDate";
import "@/styles/profile/SubscriptionCard.css";

type Props = {
  subscription?: Subscription | null;
};

const STATUS_LABEL: Record<Subscription["status"], string> = {
  trialing: "Пробный период",
  active: "Активна",
  expired: "Истекла",
  cancelled: "Отменена",
};

export default function SubscriptionCard({ subscription }: Props) {
  const isActive = subscription?.isActive ?? false;
  const status = subscription?.status;

  return (
    <InfoCard
      className="subscription-card"
      title={
        <span className="player-profile__summary-head">
          <span className="player-profile__summary-title">
            <Crown size={14} className="subscription-card__icon" /> Подписка
          </span>
          {status ? (
            <span
              className={`subscription-card__badge subscription-card__badge--${isActive ? "active" : "inactive"}`}
            >
              {STATUS_LABEL[status]}
            </span>
          ) : null}
        </span>
      }
    >
      {isActive ? (
        <div className="subscription-card__body">
          {subscription?.organizationName ? (
            <p className="subscription-card__org">{subscription.organizationName}</p>
          ) : null}
          <p className="subscription-card__line">
            {subscription?.expiresAt
              ? `Действует до ${formatDateTime(subscription.expiresAt)}`
              : "Бессрочный доступ"}
          </p>
          {typeof subscription?.daysLeft === "number" && subscription.expiresAt ? (
            <p className="subscription-card__days">
              Осталось дней: <strong>{subscription.daysLeft}</strong>
            </p>
          ) : null}
          <p className="subscription-card__hint">
            Открыт доступ к клубам, турнирам и объявлениям.
          </p>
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
