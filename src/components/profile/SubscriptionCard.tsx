"use client";

import Link from "next/link";
import { CalendarClock, Crown, Infinity } from "lucide-react";
import InfoCard from "@/components/card/InfoCard";
import type { Subscription, User } from "@/types/user";
import { formatDateTime } from "@/utils/formatDate";
import "@/styles/profile/SubscriptionCard.css";

type Props = {
  subscription?: Subscription | null;
  userType?: User["type"];
};

const TRIAL_TOTAL_DAYS = 14;

const STATUS_LABEL: Record<Subscription["status"], string> = {
  trialing: "Пробный период",
  active: "Активна",
  expired: "Истекла",
  cancelled: "Отменена",
};

function pluralDays(count: number): string {
  const mod10 = count % 10;
  const mod100 = count % 100;
  if (mod100 >= 11 && mod100 <= 14) return "дней";
  if (mod10 === 1) return "день";
  if (mod10 >= 2 && mod10 <= 4) return "дня";
  return "дней";
}

function getSubscriptionEndDate(subscription?: Subscription | null): string | null {
  if (!subscription) return null;
  if (subscription.status === "trialing") {
    return subscription.trialEndsAt ?? subscription.expiresAt ?? null;
  }
  return subscription.expiresAt ?? null;
}

function getTrialProgressPercent(daysLeft: number): number {
  const clamped = Math.min(Math.max(daysLeft, 0), TRIAL_TOTAL_DAYS);
  return Math.round((clamped / TRIAL_TOTAL_DAYS) * 100);
}

function SubscriptionDurationPanel({
  subscription,
}: {
  subscription?: Subscription | null;
}) {
  const endDate = getSubscriptionEndDate(subscription);
  const daysLeft = subscription?.daysLeft;
  const hasCountdown = typeof daysLeft === "number";
  const isUnlimited = !endDate && subscription?.status === "active";

  if (isUnlimited) {
    return (
      <div className="subscription-card__duration subscription-card__duration--unlimited">
        <div className="subscription-card__duration-icon" aria-hidden>
          <Infinity size={22} />
        </div>
        <div className="subscription-card__duration-content">
          <span className="subscription-card__duration-label">Бессрочный доступ</span>
          <span className="subscription-card__duration-caption">
            Все возможности организатора открыты без ограничения по сроку
          </span>
        </div>
      </div>
    );
  }

  if (hasCountdown) {
    const progress =
      subscription?.status === "trialing" ? getTrialProgressPercent(daysLeft) : null;

    return (
      <div
        className={`subscription-card__duration${
          subscription?.status === "trialing"
            ? " subscription-card__duration--trial"
            : " subscription-card__duration--active"
        }`}
      >
        <div className="subscription-card__duration-counter">
          <span className="subscription-card__duration-value">{daysLeft}</span>
          <span className="subscription-card__duration-unit">
            {pluralDays(daysLeft)} осталось
          </span>
        </div>

        {progress !== null ? (
          <div
            className="subscription-card__duration-progress"
            role="progressbar"
            aria-valuenow={progress}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Остаток пробного периода"
          >
            <span
              className="subscription-card__duration-progress-fill"
              style={{ width: `${progress}%` }}
            />
          </div>
        ) : null}

        {endDate ? (
          <p className="subscription-card__duration-date">
            <CalendarClock size={14} aria-hidden />
            <span>до {formatDateTime(endDate)}</span>
          </p>
        ) : null}
      </div>
    );
  }

  if (endDate) {
    return (
      <div className="subscription-card__duration subscription-card__duration--date-only">
        <p className="subscription-card__duration-date">
          <CalendarClock size={14} aria-hidden />
          <span>
            {subscription?.status === "trialing" ? "Пробный период" : "Подписка"} до{" "}
            {formatDateTime(endDate)}
          </span>
        </p>
      </div>
    );
  }

  return (
    <p className="subscription-card__line">Статус подписчика активен</p>
  );
}

function getSubscriberHint(subscription?: Subscription | null): string {
  if (subscription?.status === "trialing") {
    return "В пробном периоде доступны создание клубов, турниров и объявлений.";
  }
  return "Доступ к созданию клубов, турниров и объявлений открыт.";
}

function getBadgeLabel(status: Subscription["status"] | undefined, isActive: boolean): string | null {
  if (isActive && status) return STATUS_LABEL[status];
  if (isActive) return "Активна";
  if (status) return STATUS_LABEL[status];
  return null;
}

export default function SubscriptionCard({ subscription }: Props) {
  const isActive = subscription?.isActive ?? false;
  const status = subscription?.status;
  const badgeLabel = getBadgeLabel(status, isActive);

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
              className={`subscription-card__badge subscription-card__badge--${isActive ? "active" : "inactive"}`}
            >
              {badgeLabel}
            </span>
          ) : null}
        </span>
      }
    >
      {isActive ? (
        <div className="subscription-card__body">
          <SubscriptionDurationPanel subscription={subscription} />
          <p className="subscription-card__hint">{getSubscriberHint(subscription)}</p>
          {subscription?.status === "trialing" ? (
            <Link href="/profile/subscription?plan=paid" className="subscription-card__cta">
              Подключить платную подписку
            </Link>
          ) : null}
        </div>
      ) : (
        <div className="subscription-card__body">
          <p className="subscription-card__line">
            {subscription
              ? "Подписка неактивна. Возможности организатора закрыты."
              : "Подписка не оформлена."}
          </p>
          <p className="subscription-card__hint">
            Оформите подписку, чтобы создавать клубы, турниры и объявления.
          </p>
          {subscription ? (
            <Link href="/profile/subscription?plan=paid" className="subscription-card__cta">
              Продлить подписку
            </Link>
          ) : (
            <div className="subscription-card__actions">
              <Link href="/profile/subscription?plan=paid" className="subscription-card__cta">
                Оформить подписку
              </Link>
              <Link
                href="/profile/subscription?plan=trial"
                className="subscription-card__cta subscription-card__cta--ghost"
              >
                Попробовать бесплатно
              </Link>
            </div>
          )}
        </div>
      )}
    </InfoCard>
  );
}
