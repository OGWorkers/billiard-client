"use client";

import { useState } from "react";
import { Check, ChevronDown } from "lucide-react";

import PrimaryButton from "@/components/button/PrimaryButton";
import PrimaryIconButton from "@/components/button/PrimaryIconButton";
import { useToast } from "@/components/toast/ToastProvider";
import { getUserErrorMessage } from "@/utils/userError";
import type { JuridicalRegisterRequestData } from "@/types/request";
import { adminService } from "@/services/admin/adminService";
import {
  APPLICATION_DATE_LABEL,
  formatApplicationProfileDateOrDash,
} from "@/utils/formatDate";

import "@/styles/application/cards.css";

function formatGender(g?: string): string | null {
  if (g === "male") return "Мужской";
  if (g === "female") return "Женский";
  const t = g?.trim();
  return t || null;
}

function formatOrgForm(t?: string): string | null {
  if (t === "too") return "ТОО";
  if (t === "ip") return "ИП";
  const x = t?.trim();
  return x || null;
}

function binOrIinLabel(orgType?: string): string {
  if (orgType === "too") return "БИН";
  if (orgType === "ip") return "ИИН";
  return "БИН / ИИН";
}

function formatRequestStatus(status?: string, subscriptionStatus?: string): string {
  switch (status) {
    case "pending":
    case "pending_review":
      return "Проверка данных";
    case "awaiting_payment":
      return "Ожидает оплату";
    case "payment_pending":
      return "Проверка оплаты";
    case "payment_rejected":
      return "Оплата не подтверждена";
    case "approved":
      switch (subscriptionStatus) {
        case "trialing":
          return "Пробный период";
        case "active":
          return "Подписка активна";
        case "expired":
          return "Подписка истекла";
        case "cancelled":
          return "Подписка отменена";
        default:
          return "Заявка одобрена";
      }
    case "rejected":
      return "Отклонено";
    case "cancelled":
      return "Отменено";
    default:
      return "Статус неизвестен";
  }
}

function formatPlanLabel(plan?: string): string | null {
  if (plan === "trial") return "Пробный период (14 дней)";
  if (plan === "paid") return "Оплата по QR";
  return null;
}

function statusChipModifier(status?: string): string {
  if (
    status === "approved" ||
    status === "awaiting_payment" ||
    status === "payment_pending"
  ) {
    return status === "approved" ? "approved" : "pending";
  }
  if (status === "rejected" || status === "payment_rejected") return "rejected";
  return "pending";
}

type JuridicalRegisterRequestCardProps = {
  requestId?: number;
  createdAt?: string;
  data?: Partial<JuridicalRegisterRequestData>;
  status?: string;
  initialAdminMessage?: string;
  onSuccess?: () => void;
};

function displayOrDash(value: string | number | null | undefined): string {
  if (value === null || value === undefined) return "—";
  if (typeof value === "number") return Number.isFinite(value) ? String(value) : "—";
  const s = value.trim();
  return s.length > 0 ? s : "—";
}

export default function JuridicalRegisterRequestCard({
  requestId,
  createdAt,
  data,
  status,
  initialAdminMessage = "",
  onSuccess,
}: JuridicalRegisterRequestCardProps) {
  const { showToast } = useToast();
  const [expanded, setExpanded] = useState(false);
  const [adminMessage, setAdminMessage] = useState(initialAdminMessage ?? "");
  const [busy, setBusy] = useState(false);

  const isDataReview =
    status === "pending" || status === "pending_review" || !status;
  const isAwaitingPayment = status === "awaiting_payment";
  const isPaymentReview = status === "payment_pending";
  const isFinal = status === "approved" || status === "rejected" || status === "cancelled";

  const runAction = async (
    action: "approve_data" | "confirm_payment" | "reject_payment" | "reject",
  ) => {
    if (requestId === undefined || busy) return;
    setBusy(true);
    try {
      await adminService.updateJuridicalApplicationAction(
        requestId,
        action,
        adminMessage.trim(),
      );
      onSuccess?.();
      showToast({ variant: "success", message: "Статус заявки обновлён" });
    } catch (error) {
      showToast({
        variant: "error",
        title: "Не удалось обновить заявку",
        message: getUserErrorMessage(
          error,
          "Сервер отклонил запрос. Проверьте, что бэкенд поддерживает новые статусы подписки.",
        ),
      });
    } finally {
      setBusy(false);
    }
  };

  const applicantDisplayName = [data?.firstName, data?.lastName, data?.middleName]
    .filter((p) => typeof p === "string" && p.trim().length > 0)
    .join(" ")
    .trim();

  const orgFormLabel = formatOrgForm(data?.organizationType);
  const planLabel = formatPlanLabel(data?.plan);
  const genderLabel = formatGender(data?.gender);
  const receivedAtLabel = createdAt?.trim()
    ? formatApplicationProfileDateOrDash(createdAt)
    : "—";

  return (
    <article className="application-card">
      <button
        type="button"
        className="application-card__toggle"
        onClick={() => setExpanded((prev) => !prev)}
        aria-expanded={expanded}
      >
        <div className="application-card__identity">
          <span className="application-card__identity-content">
            <p className="application-card__eyebrow">Заявка на подписку</p>
            <p className="application-card__name">
              {applicantDisplayName || "Данные не получены"}
            </p>
            <p className="application-card__meta application-card__received-at">
              {APPLICATION_DATE_LABEL.sent}: {receivedAtLabel}
            </p>
          </span>
        </div>
        <div className="application-card__status">
          <span
            className={`application-card__status-chip application-card__status-chip--${statusChipModifier(status)}`}
          >
            {formatRequestStatus(status, data?.subscriptionStatus)}
          </span>
          <ChevronDown
            size={18}
            className={`application-card__toggle-icon ${expanded ? "is-open" : ""}`}
          />
        </div>
      </button>

      <div className={`application-card__expand ${expanded ? "is-open" : ""}`}>
        <section className="application-card__section">
          <h4 className="application-card__section-title">Заявка</h4>
          <div className="application-card__grid">
            <div className="application-card__row">
              <span className="application-card__label">Номер заявки</span>
              <span className="application-card__value">{displayOrDash(requestId)}</span>
            </div>
            <div className="application-card__row">
              <span className="application-card__label">Дата и время поступления</span>
              <span className="application-card__value">{receivedAtLabel}</span>
            </div>
          </div>
        </section>

        <section className="application-card__section">
          <h4 className="application-card__section-title">Заявитель (ФИО)</h4>
          <div className="application-card__grid">
            <div className="application-card__row">
              <span className="application-card__label">Имя</span>
              <span className="application-card__value">{displayOrDash(data?.firstName)}</span>
            </div>
            <div className="application-card__row">
              <span className="application-card__label">Фамилия</span>
              <span className="application-card__value">{displayOrDash(data?.lastName)}</span>
            </div>
            <div className="application-card__row">
              <span className="application-card__label">Отчество</span>
              <span className="application-card__value">{displayOrDash(data?.middleName)}</span>
            </div>
          </div>
        </section>

        <section className="application-card__section">
          <h4 className="application-card__section-title">Контактные данные</h4>
          <div className="application-card__grid">
            <div className="application-card__row">
              <span className="application-card__label">Телефон</span>
              <span className="application-card__value">{displayOrDash(data?.phone)}</span>
            </div>
            <div className="application-card__row">
              <span className="application-card__label">Email</span>
              <span className="application-card__value">{displayOrDash(data?.email)}</span>
            </div>
            <div className="application-card__row">
              <span className="application-card__label">Пол</span>
              <span className="application-card__value">{genderLabel ?? "—"}</span>
            </div>
          </div>
        </section>

        <section className="application-card__section">
          <h4 className="application-card__section-title">Локация</h4>
          <div className="application-card__grid">
            <div className="application-card__row">
              <span className="application-card__label">Страна / код</span>
              <span className="application-card__value">{displayOrDash(data?.country)}</span>
            </div>
            <div className="application-card__row">
              <span className="application-card__label">Город</span>
              <span className="application-card__value">{displayOrDash(data?.city)}</span>
            </div>
          </div>
        </section>

        <section className="application-card__section">
          <h4 className="application-card__section-title">Организация</h4>
          <div className="application-card__grid">
            <div className="application-card__row">
              <span className="application-card__label">Способ оформления</span>
              <span className="application-card__value">{planLabel ?? "—"}</span>
            </div>
            <div className="application-card__row">
              <span className="application-card__label">Форма</span>
              <span className="application-card__value">{orgFormLabel ?? "—"}</span>
            </div>
            <div className="application-card__row">
              <span className="application-card__label">{binOrIinLabel(data?.organizationType)}</span>
              <span className="application-card__value">{displayOrDash(data?.organizationCode)}</span>
            </div>
            <div className="application-card__row">
              <span className="application-card__label">Название организации</span>
              <span className="application-card__value">{displayOrDash(data?.organizationName)}</span>
            </div>
            <div className="application-card__row">
              <span className="application-card__label">ФИО плательщика</span>
              <span className="application-card__value">{displayOrDash(data?.payerName)}</span>
            </div>
            <div className="application-card__row">
              <span className="application-card__label">Клуб в заявке</span>
              <span className="application-card__value">
                {data?.clubName?.trim()
                  ? [
                      data.clubName.trim(),
                      data.clubId != null && data.clubId > 0 ? `(ID ${data.clubId})` : null,
                    ]
                      .filter(Boolean)
                      .join(" ")
                  : data?.clubId != null && data.clubId > 0
                    ? `ID ${data.clubId}`
                    : "Не указан"}
              </span>
            </div>
          </div>
        </section>

        <section className="application-card__section">
          <h4 className="application-card__section-title">Сообщение админа</h4>
          <label className="application-card__admin-message-wrap">
            <span className="application-card__label">Комментарий к решению</span>
            <textarea
              className="application-card__admin-message"
              placeholder="Например: Kaspi, 5000 KZT, 10.06.2026"
              value={adminMessage}
              onChange={(event) => setAdminMessage(event.target.value)}
              rows={4}
              disabled={isFinal}
            />
          </label>
        </section>

        {isDataReview ? (
          <div className="application-card__actions">
            <PrimaryButton
              text="Отклонить заявку"
              className="application-card__button application-card__button--decline"
              onClick={() => void runAction("reject")}
              disabled={busy}
            />
            <PrimaryIconButton
              text="Одобрить данные"
              icon={Check}
              className="application-card__button application-card__button--approve"
              onClick={() => void runAction("approve_data")}
              disabled={busy}
            />
          </div>
        ) : null}

        {isAwaitingPayment ? (
          <p className="application-card__meta application-card__meta--hint">
            Пользователь должен оплатить по QR-коду. После нажатия «Я оплатил» заявка перейдёт в
            проверку оплаты.
          </p>
        ) : null}

        {isPaymentReview ? (
          <div className="application-card__actions">
            <PrimaryButton
              text="Отклонить"
              className="application-card__button application-card__button--decline"
              onClick={() => void runAction("reject_payment")}
              disabled={busy}
            />
            <PrimaryIconButton
              text="Одобрить"
              icon={Check}
              className="application-card__button application-card__button--approve"
              onClick={() => void runAction("confirm_payment")}
              disabled={busy}
            />
          </div>
        ) : null}

        {isAwaitingPayment ? (
          <div className="application-card__actions">
            <PrimaryIconButton
              text="Подтвердить оплату вручную"
              icon={Check}
              className="application-card__button application-card__button--approve"
              onClick={() => void runAction("confirm_payment")}
              disabled={busy}
            />
          </div>
        ) : null}
      </div>
    </article>
  );
}
