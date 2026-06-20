"use client";

import { useState } from "react";
import { Check, ChevronDown } from "lucide-react";

import PrimaryButton from "@/components/button/PrimaryButton";
import PrimaryIconButton from "@/components/button/PrimaryIconButton";
import { useToast } from "@/components/toast/ToastProvider";
import { getUserErrorMessage } from "@/utils/userError";
import type { CreateClubRequestData } from "@/types/request";
import { adminService } from "@/services/admin/adminService";
import {
  APPLICATION_DATE_LABEL,
  formatApplicationProfileDateOrDash,
} from "@/utils/formatDate";

import "@/styles/application/cards.css";

type ClubApplicationRequestCardProps = {
  requestId: number;
  createdAt?: string;
  data: Partial<CreateClubRequestData>;
  status?: string;
  initialAdminMessage?: string;
  applicantName?: string;
  onSuccess?: () => void;
};

function displayOrDash(value: string | number | null | undefined): string {
  if (value === null || value === undefined) return "—";
  if (typeof value === "number") return Number.isFinite(value) ? String(value) : "—";
  const s = value.trim();
  return s.length > 0 ? s : "—";
}

function formatStatus(status?: string): string {
  switch (status) {
    case "pending_review":
      return "Проверка данных";
    case "approved":
      return "Одобрено";
    case "rejected":
      return "Отклонено";
    case "cancelled":
      return "Отменено";
    default:
      return "Статус неизвестен";
  }
}

function statusChipModifier(status?: string): string {
  if (status === "approved") return "approved";
  if (status === "rejected") return "rejected";
  return "pending";
}

export default function ClubApplicationRequestCard({
  requestId,
  createdAt,
  data,
  status,
  initialAdminMessage = "",
  applicantName,
  onSuccess,
}: ClubApplicationRequestCardProps) {
  const { showToast } = useToast();
  const [expanded, setExpanded] = useState(false);
  const [adminMessage, setAdminMessage] = useState(initialAdminMessage);
  const [busy, setBusy] = useState(false);

  const isReview = status === "pending_review" || !status;
  const isFinal = status === "approved" || status === "rejected" || status === "cancelled";
  const receivedAtLabel = createdAt?.trim()
    ? formatApplicationProfileDateOrDash(createdAt)
    : "—";

  const runAction = async (action: "approve" | "reject") => {
    if (busy) return;
    setBusy(true);
    try {
      await adminService.updateClubApplicationAction(requestId, action, adminMessage.trim());
      onSuccess?.();
      showToast({ variant: "success", message: "Статус заявки обновлён" });
    } catch (error) {
      showToast({
        variant: "error",
        title: "Не удалось обновить заявку",
        message: getUserErrorMessage(error, "Сервер отклонил запрос."),
      });
    } finally {
      setBusy(false);
    }
  };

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
            <p className="application-card__eyebrow">Заявка на создание клуба</p>
            <p className="application-card__name">{data.name?.trim() || "Без названия"}</p>
            <p className="application-card__meta application-card__received-at">
              {applicantName ? `${applicantName} · ` : ""}
              {APPLICATION_DATE_LABEL.sent}: {receivedAtLabel}
            </p>
          </span>
        </div>
        <div className="application-card__status">
          <span
            className={`application-card__status-chip application-card__status-chip--${statusChipModifier(status)}`}
          >
            {formatStatus(status)}
          </span>
          <ChevronDown
            size={18}
            className={`application-card__toggle-icon ${expanded ? "is-open" : ""}`}
          />
        </div>
      </button>

      <div className={`application-card__expand ${expanded ? "is-open" : ""}`}>
        <section className="application-card__section">
          <h4 className="application-card__section-title">Данные клуба</h4>
          <div className="application-card__grid">
            <div className="application-card__row">
              <span className="application-card__label">Название</span>
              <span className="application-card__value">{displayOrDash(data.name)}</span>
            </div>
            <div className="application-card__row">
              <span className="application-card__label">Город</span>
              <span className="application-card__value">{displayOrDash(data.city)}</span>
            </div>
            <div className="application-card__row">
              <span className="application-card__label">Адрес</span>
              <span className="application-card__value">{displayOrDash(data.address)}</span>
            </div>
            <div className="application-card__row">
              <span className="application-card__label">Телефон</span>
              <span className="application-card__value">{displayOrDash(data.contactPhone)}</span>
            </div>
            {data.description?.trim() ? (
              <div className="application-card__row application-card__row--full">
                <span className="application-card__label">Описание</span>
                <span className="application-card__value">{data.description}</span>
              </div>
            ) : null}
          </div>
        </section>

        {isReview ? (
          <section className="application-card__section">
            <label className="application-card__label" htmlFor={`club-admin-msg-${requestId}`}>
              Комментарий администратора
            </label>
            <textarea
              id={`club-admin-msg-${requestId}`}
              className="application-card__textarea"
              value={adminMessage}
              onChange={(e) => setAdminMessage(e.target.value)}
              rows={3}
              placeholder="Необязательно при одобрении"
            />
            <div className="application-card__actions">
              <PrimaryButton
                text="Отклонить заявку"
                className="application-card__button application-card__button--decline"
                onClick={() => void runAction("reject")}
                disabled={busy}
              />
              <PrimaryIconButton
                text="Одобрить"
                icon={Check}
                className="application-card__button application-card__button--approve"
                onClick={() => void runAction("approve")}
                disabled={busy}
              />
            </div>
          </section>
        ) : null}

        {isFinal && initialAdminMessage?.trim() ? (
          <section className="application-card__section">
            <h4 className="application-card__section-title">Комментарий</h4>
            <p className="application-card__text">{initialAdminMessage}</p>
          </section>
        ) : null}
      </div>
    </article>
  );
}
