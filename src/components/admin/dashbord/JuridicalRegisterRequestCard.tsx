"use client";

import { useState, useEffect } from "react";
import { Check, ChevronDown } from "lucide-react";

import PrimaryButton from "@/components/button/PrimaryButton";
import PrimaryIconButton from "@/components/button/PrimaryIconButton";
import { JuridicalRegisterRequestData } from "@/types/user";
import { adminService } from "@/services/admin/adminService";

import "@/styles/application/cards.css";

type JuridicalRegisterRequestCardProps = {
  requestId?: number;
  createdAt?: string;
  data?: Partial<JuridicalRegisterRequestData>;
  status?: string;
  initialAdminMessage?: string;
  onSuccess?: () => void;
};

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
              Заявка на регистрацию юрлица
            </p>
            <p className="application-card__name">
              {data?.firstName && data?.lastName && data?.middleName
                ? `${data.firstName} ${data.lastName} ${data.middleName}`
                : "Данные не получены"}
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
          <h4 className="application-card__section-title">Контактные данные</h4>
          <div className="application-card__grid">
            <div className="application-card__row">
              <span className="application-card__label">Телефон</span>
              <span className="application-card__value">
                {data?.phone?.trim() || "Данные не получены"}
              </span>
            </div>

            <div className="application-card__row">
              <span className="application-card__label">Email</span>
              <span className="application-card__value">
                {data?.email || "Данные не получены"}
              </span>
            </div>
          </div>
        </section>

        <section className="application-card__section">
          <h4 className="application-card__section-title">
            Данные организации
          </h4>
          <div className="application-card__grid">
            <div className="application-card__row">
              <span className="application-card__label">
                Название организации
              </span>
              <span className="application-card__value">
                {data?.organizationName || "Данные не получены"}
              </span>
            </div>

            {data?.organizationCode ? (
              <div className="application-card__row">
                <span className="application-card__label">БИН</span>
                <span className="application-card__value">
                  {data?.organizationCode || "Данные не получены"}
                </span>
              </div>
            ) : (
              <div className="application-card__row">
                <span className="application-card__label">ИИН</span>
                <span className="application-card__value">
                  {data?.organizationType || "Данные не получены"}
                </span>
              </div>
            )}

            <div className="application-card__row">
              <span className="application-card__label">Дата заявки</span>
              <span className="application-card__value">
                {createdAt
                  ? new Date(createdAt).toLocaleDateString()
                  : "Данные не получены"}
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
