"use client";

import { useMemo, useState } from "react";
import { Check, ChevronDown } from "lucide-react";

import PrimaryButton from "@/components/button/PrimaryButton";
import PrimaryIconButton from "@/components/button/PrimaryIconButton";
import { JuridicalRegisterRequestData } from "@/types/request";

import "@/styles/application/cards.css";

type JuridicalRegisterRequestCardProps = {
  requestId?: number;
  createdAt?: string;
  data?: Partial<JuridicalRegisterRequestData>;
  initialAdminMessage?: string;
  onApprove?: (params: { requestId?: number; adminMessage: string }) => void;
  onReject?: (params: { requestId?: number; adminMessage: string }) => void;
};

const placeholderByField: Record<keyof JuridicalRegisterRequestData, string> = {
  firstName: "TODO: data.firstName",
  lastName: "TODO: data.lastName",
  middleName: "TODO: data.middleName",
  organizationName: "TODO: data.organizationName",
  businessIdNumber: "TODO: data.businessIdNumber",
  individualIdNumber: "TODO: data.individualIdNumber",
  phone: "TODO: data.phone",
  email: "TODO: data.email",
};

function resolveField(
  value: string | undefined,
  field: keyof JuridicalRegisterRequestData,
) {
  const trimmed = value?.trim();
  return trimmed ? trimmed : placeholderByField[field];
}

export default function JuridicalRegisterRequestCard({
  requestId,
  createdAt,
  data,
  initialAdminMessage = "",
  onApprove,
  onReject,
}: JuridicalRegisterRequestCardProps) {
  const [expanded, setExpanded] = useState(false);
  const [adminMessage, setAdminMessage] = useState(initialAdminMessage);

  const fullName = useMemo(() => {
    const parts = [data?.lastName, data?.firstName, data?.middleName]
      .map((value) => value?.trim())
      .filter(Boolean) as string[];

    return parts.length > 0 ? parts.join(" ") : "TODO: data.lastName data.firstName data.middleName";
  }, [data?.firstName, data?.lastName, data?.middleName]);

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
            <p className="application-card__eyebrow">Заявка на регистрацию юрлица</p>
            <p className="application-card__name">{fullName}</p>
          </span>
        </div>
        <ChevronDown
          size={18}
          className={`application-card__toggle-icon ${expanded ? "is-open" : ""}`}
        />
      </button>

      <div className={`application-card__expand ${expanded ? "is-open" : ""}`}>
        <section className="application-card__section">
          <h4 className="application-card__section-title">Контактные данные</h4>
          <div className="application-card__grid">
            <div className="application-card__row">
              <span className="application-card__label">Телефон</span>
              <span className="application-card__value">{resolveField(data?.phone, "phone")}</span>
            </div>

            <div className="application-card__row">
              <span className="application-card__label">Email</span>
              <span className="application-card__value">{resolveField(data?.email, "email")}</span>
            </div>
          </div>
        </section>

        <section className="application-card__section">
          <h4 className="application-card__section-title">Данные организации</h4>
          <div className="application-card__grid">
            <div className="application-card__row">
              <span className="application-card__label">Название организации</span>
              <span className="application-card__value">
                {resolveField(data?.organizationName, "organizationName")}
              </span>
            </div>

            <div className="application-card__row">
              <span className="application-card__label">БИН</span>
              <span className="application-card__value">
                {resolveField(data?.businessIdNumber, "businessIdNumber")}
              </span>
            </div>

            <div className="application-card__row">
              <span className="application-card__label">ИИН</span>
              <span className="application-card__value">
                {resolveField(data?.individualIdNumber, "individualIdNumber")}
              </span>
            </div>

            <div className="application-card__row">
              <span className="application-card__label">Дата заявки</span>
              <span className="application-card__value">
                {createdAt?.trim() || "TODO: request.createdAt"}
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
            onClick={() => onReject?.({ requestId, adminMessage: adminMessage.trim() })}
          />

          <PrimaryIconButton
            text="Одобрить"
            icon={Check}
            className="application-card__button application-card__button--approve"
            onClick={() => onApprove?.({ requestId, adminMessage: adminMessage.trim() })}
          />
        </div>
      </div>
    </article>
  );
}
