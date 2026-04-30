"use client";

import { useState } from "react";
import PrimaryButton from "@/components/button/PrimaryButton";
import PrimaryIconButton from "@/components/button/PrimaryIconButton";
import { Check, ChevronDown, Mail, MapPin, Phone } from "lucide-react";
import { tournamentService } from "@/services/tournamentsService";
import { toast } from "sonner";
import type { TournamentApplication } from "@/types/tournament";
import "@/styles/application/cards.css";

type Props = {
  application: TournamentApplication;
  onStatusChange?: (id: number, status: "approved" | "rejected") => void;
};

const genderLabel: Record<string, string> = {
  male: "Мужской",
  female: "Женский",
};

export default function TournamentParticipationRequestCard({ application, onStatusChange }: Props) {
  const [expanded, setExpanded] = useState(false);
  const [status, setStatus] = useState<TournamentApplication["status"]>(application.status);
  const [loading, setLoading] = useState(false);

  const applicantName = [application.lastName, application.firstName, application.middleName]
    .filter(Boolean)
    .join(" ");

  const avatarFallback =
    applicantName
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase())
      .join("") || "U";

  const handleToggle = async (nextStatus: "approved" | "rejected") => {
    setLoading(true);
    try {
      await tournamentService.toggleApplicationStatus(application.id, nextStatus);
      setStatus(nextStatus);
      onStatusChange?.(application.id, nextStatus);
    } catch {
      toast.error("Не удалось изменить статус заявки");
    } finally {
      setLoading(false);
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
          <span className="application-card__avatar" aria-hidden="true">
            {avatarFallback}
          </span>
          <span className="application-card__identity-content">
            <p className="application-card__eyebrow">Заявка на участие в турнире</p>
            <p className="application-card__name">{applicantName}</p>
          </span>
        </div>
        <div className="application-card__right-section">
          <span
            className={`application-card__status-chip ${
              status === "approved"
                ? "application-card__status-chip--approved"
                : status === "rejected"
                ? "application-card__status-chip--rejected"
                : "application-card__status-chip--pending"
            }`}
          >
            {status === "approved" ? "Одобрено" : status === "rejected" ? "Отказано" : "Ожидание"}
          </span>
          <ChevronDown
            size={18}
            className={`application-card__toggle-icon ${expanded ? "is-open" : ""}`}
          />
        </div>
      </button>

      <div className={`application-card__expand ${expanded ? "is-open" : ""}`}>
        <section className="application-card__section">
          <h4 className="application-card__section-title">Основное</h4>
          <div className="application-card__grid">
            <div className="application-card__row">
              <span className="application-card__label">Дата рождения</span>
              <span className="application-card__value">
                {application.birthDate ? application.birthDate.split("T")[0] : "—"}
              </span>
            </div>
            <div className="application-card__row">
              <span className="application-card__label">Пол</span>
              <span className="application-card__value">
                {genderLabel[application.gender] ?? application.gender}
              </span>
            </div>
          </div>
        </section>

        <section className="application-card__section">
          <h4 className="application-card__section-title">Контакты</h4>
          <div className="application-card__grid">
            <div className="application-card__row">
              <span className="application-card__label">
                <Mail size={14} aria-hidden="true" />
                Почта
              </span>
              <span className="application-card__value">{application.email || "—"}</span>
            </div>
            <div className="application-card__row">
              <span className="application-card__label">
                <Phone size={14} aria-hidden="true" />
                Телефон
              </span>
              <span className="application-card__value">{application.phone}</span>
            </div>
          </div>
        </section>

        <section className="application-card__section">
          <h4 className="application-card__section-title">Локация</h4>
          <div className="application-card__grid">
            <div className="application-card__row">
              <span className="application-card__label">Страна</span>
              <span className="application-card__value">{application.countryCode || "—"}</span>
            </div>
            <div className="application-card__row">
              <span className="application-card__label">
                <MapPin size={14} aria-hidden="true" />
                Город
              </span>
              <span className="application-card__value">{application.city || "—"}</span>
            </div>
          </div>
        </section>

        <section className="application-card__section">
          <h4 className="application-card__section-title">Описание</h4>
          <div className="application-card__description-box">
            <p className="application-card__description">{application.bio}</p>
          </div>
        </section>

        <div className="application-card__status">
          {status === "pending" && (
            <span className="application-card__status-text application-card__status-text--pending">
              Ожидает рассмотрения
            </span>
          )}
          {status === "approved" && (
            <span className="application-card__status-text application-card__status-text--approved">
              Одобрено
            </span>
          )}
          {status === "rejected" && (
            <span className="application-card__status-text application-card__status-text--rejected">
              Отказано
            </span>
          )}
        </div>

        <div className="application-card__actions">
          <PrimaryButton
            text="Отказать"
            className="application-card__button application-card__button--decline"
            onClick={() => handleToggle("rejected")}
            disabled={loading || status === "rejected"}
          />
          <PrimaryIconButton
            text="Подтвердить"
            icon={Check}
            className="application-card__button application-card__button--approve"
            onClick={() => handleToggle("approved")}
            disabled={loading || status === "approved"}
          />
        </div>
      </div>
    </article>
  );
}
