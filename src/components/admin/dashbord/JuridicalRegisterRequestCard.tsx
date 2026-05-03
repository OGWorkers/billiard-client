"use client";

import { useState, useEffect } from "react";
import { Check, ChevronDown } from "lucide-react";

import PrimaryButton from "@/components/button/PrimaryButton";
import PrimaryIconButton from "@/components/button/PrimaryIconButton";
import type { JuridicalRegisterRequestData } from "@/types/request";
import { adminService } from "@/services/admin/adminService";
import { formatApplicationProfileDateOrDash } from "@/utils/formatDate";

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
  const [expanded, setExpanded] = useState(false);
  const [adminMessage, setAdminMessage] = useState(initialAdminMessage ?? "");
  const isPending = status === "pending";

  useEffect(() => {
    setAdminMessage(initialAdminMessage ?? "");
  }, [initialAdminMessage]);

  const handleApprove = async () => {
    try {
      if (requestId !== undefined && isPending) {
        await adminService.updateJuridicalRequestStatus(
          requestId,
          "approved",
          adminMessage.trim(),
        );
        onSuccess?.();
      }
    } catch (error) {
      console.error("Error approving request:", error);
    }
  };

  const handleReject = async () => {
    try {
      if (requestId !== undefined && isPending) {
        await adminService.updateJuridicalRequestStatus(
          requestId,
          "rejected",
          adminMessage.trim(),
        );
        onSuccess?.();
      }
    } catch (error) {
      console.error("Error rejecting request:", error);
    }
  };

  const statusLabel =
    status === "pending"
      ? "В ожидании"
      : status === "approved"
        ? "Одобрено"
        : status === "rejected"
          ? "Отклонено"
          : "Статус неизвестен";

  const applicantDisplayName = [data?.firstName, data?.lastName, data?.middleName]
    .filter((p) => typeof p === "string" && p.trim().length > 0)
    .join(" ")
    .trim();

  const orgFormLabel = formatOrgForm(data?.organizationType);
  const genderLabel = formatGender(data?.gender);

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
            <p className="application-card__eyebrow">
              Заявка на статус юридического лица
            </p>
            <p className="application-card__name">
              {applicantDisplayName || "Данные не получены"}
            </p>
          </span>
        </div>
        <div className="application-card__status">
          <span
            className={`application-card__status-chip application-card__status-chip--${status || "pending"}`}
          >
            {statusLabel}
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
              <span className="application-card__label">Дата подачи</span>
              <span className="application-card__value">
                {createdAt ? formatApplicationProfileDateOrDash(createdAt) : "—"}
              </span>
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
            <span className="application-card__label">
              Комментарий к решению
            </span>
            <textarea
              className="application-card__admin-message"
              placeholder="Оставьте комментарий для заявителя"
              value={adminMessage}
              onChange={(event) => setAdminMessage(event.target.value)}
              rows={4}
            />
          </label>
        </section>

        <div className="application-card__actions">
          <PrimaryButton
            text="Отклонить"
            className="application-card__button application-card__button--decline"
            onClick={handleReject}
            disabled={!isPending}
          />

          <PrimaryIconButton
            text="Подтвердить"
            icon={Check}
            className="application-card__button application-card__button--approve"
            onClick={handleApprove}
            disabled={!isPending}
          />
        </div>
      </div>
    </article>
  );
}
