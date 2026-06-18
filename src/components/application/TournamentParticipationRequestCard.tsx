"use client";

import { Fragment, useEffect, useState } from "react";
import ConfirmDialog from "@/components/feedback/ConfirmDialog";
import PrimaryButton from "@/components/button/PrimaryButton";
import PrimaryIconButton from "@/components/button/PrimaryIconButton";
import SecondaryButton from "@/components/button/SecondaryButton";
import { Check, ChevronDown, Mail, MapPin, Phone } from "lucide-react";
import { tournamentService } from "@/services/tournamentsService";
import { toast } from "sonner";
import { getUserErrorMessage } from "@/utils/userError";
import type {
  Tournament,
  TournamentApplication,
  TournamentApplicationStatus,
} from "@/types/tournament";
import "@/styles/application/cards.css";

type Props = {
  application: TournamentApplication;
  /** Статус турнира: для отзыва одобрения только при upcoming. */
  tournamentStatus: Tournament["status"];
  onStatusChange?: (id: number, status: "approved" | "rejected") => void;
};

const genderLabel: Record<string, string> = {
  male: "Мужской",
  female: "Женский",
};

const chipClass = (s: TournamentApplicationStatus) => {
  if (s === "approved") return "application-card__status-chip--approved";
  if (s === "rejected") return "application-card__status-chip--rejected";
  if (s === "cancelled") return "application-card__status-chip--cancelled";
  return "application-card__status-chip--pending";
};

const chipText = (s: TournamentApplicationStatus) => {
  if (s === "approved") return "Одобрено";
  if (s === "rejected") return "Отказано";
  if (s === "cancelled") return "Отменено";
  return "Ожидание";
};

export default function TournamentParticipationRequestCard({
  application,
  tournamentStatus,
  onStatusChange,
}: Props) {
  const [expanded, setExpanded] = useState(false);
  const [status, setStatus] = useState<TournamentApplicationStatus>(
    application.status,
  );
  const [loading, setLoading] = useState(false);
  const [revokeDialogOpen, setRevokeDialogOpen] = useState(false);
  const [approveDialogOpen, setApproveDialogOpen] = useState(false);

  useEffect(() => {
    setStatus(application.status);
  }, [application.id, application.status]);

  const applicantName = [
    application.lastName,
    application.firstName,
    application.middleName,
  ]
    .filter(Boolean)
    .join(" ");

  const avatarFallback =
    applicantName
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase())
      .join("") || "U";

  const runToggle = async (nextStatus: "approved" | "rejected") => {
    setLoading(true);
    try {
      await tournamentService.toggleApplicationStatus(
        application.id,
        nextStatus,
      );
      setStatus(nextStatus);
      onStatusChange?.(application.id, nextStatus);
    } catch (e) {
      toast.error(getUserErrorMessage(e, "Не удалось изменить статус заявки"));
    } finally {
      setLoading(false);
    }
  };

  const handleToggle = (nextStatus: "approved" | "rejected") => {
    void runToggle(nextStatus);
  };

  const confirmRevokeAfterApproval = async () => {
    setLoading(true);
    try {
      await tournamentService.toggleApplicationStatus(
        application.id,
        "rejected",
      );
      setStatus("rejected");
      onStatusChange?.(application.id, "rejected");
      setRevokeDialogOpen(false);
    } catch (e) {
      toast.error(getUserErrorMessage(e, "Не удалось изменить статус заявки"));
    } finally {
      setLoading(false);
    }
  };

  const confirmApproveAfterRejection = async () => {
    setLoading(true);
    try {
      await tournamentService.toggleApplicationStatus(
        application.id,
        "approved",
      );
      setStatus("approved");
      onStatusChange?.(application.id, "approved");
      setApproveDialogOpen(false);
    } catch (e) {
      toast.error(getUserErrorMessage(e, "Не удалось изменить статус заявки"));
    } finally {
      setLoading(false);
    }
  };

  const canRevokeAfterApproval =
    status === "approved" && tournamentStatus === "upcoming";
  const canApproveAfterRejection =
    status === "rejected" && tournamentStatus === "upcoming";
  const isFinalWithoutActions =
    status === "cancelled" ||
    (status === "rejected" && tournamentStatus !== "upcoming") ||
    (status === "approved" && tournamentStatus !== "upcoming");

  return (
    <Fragment>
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
              <p className="application-card__eyebrow">
                Заявка на участие в турнире
              </p>
              <p className="application-card__name">{applicantName}</p>
            </span>
          </div>
          <div className="application-card__right-section">
            <div className="flex row items-center gap-2">
              <span
                className={`application-card__status-chip ${chipClass(status)}`}
              >
                {chipText(status)}
              </span>
              <ChevronDown
                size={18}
                className={`application-card__toggle-icon ${expanded ? "is-open" : ""}`}
              />
            </div>
          </div>
        </button>

        <div
          className={`application-card__expand ${expanded ? "is-open" : ""}`}
        >
          <section className="application-card__section">
            <h4 className="application-card__section-title">Основное</h4>
            <div className="application-card__grid">
              <div className="application-card__row">
                <span className="application-card__label">Дата рождения</span>
                <span className="application-card__value">
                  {application.birthDate
                    ? application.birthDate.split("T")[0]
                    : "—"}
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
                <span className="application-card__value">
                  {application.email || "—"}
                </span>
              </div>
              <div className="application-card__row">
                <span className="application-card__label">
                  <Phone size={14} aria-hidden="true" />
                  Телефон
                </span>
                <span className="application-card__value">
                  {application.phone}
                </span>
              </div>
            </div>
          </section>

          <section className="application-card__section">
            <h4 className="application-card__section-title">Локация</h4>
            <div className="application-card__grid">
              <div className="application-card__row">
                <span className="application-card__label">Страна</span>
                <span className="application-card__value">
                  {application.countryCode || "—"}
                </span>
              </div>
              <div className="application-card__row">
                <span className="application-card__label">
                  <MapPin size={14} aria-hidden="true" />
                  Город
                </span>
                <span className="application-card__value">
                  {application.city || "—"}
                </span>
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
            {status === "cancelled" && (
              <span className="application-card__status-text application-card__status-text--pending">
                Отменено участником
              </span>
            )}
          </div>

          {!isFinalWithoutActions && status === "pending" ? (
            <div className="application-card__actions">
              <PrimaryButton
                text="Отказать"
                className="application-card__button application-card__button--decline"
                onClick={() => handleToggle("rejected")}
                disabled={loading}
              />
              <PrimaryIconButton
                text="Подтвердить"
                icon={Check}
                className="application-card__button application-card__button--approve"
                onClick={() => handleToggle("approved")}
                disabled={loading}
              />
            </div>
          ) : null}

          {canRevokeAfterApproval ? (
            <div className="application-card__actions application-card__actions--revoke">
              <SecondaryButton
                text="Отклонить после одобрения"
                className="application-card__button application-card__button--decline"
                onClick={() => setRevokeDialogOpen(true)}
                disabled={loading}
              />
            </div>
          ) : null}

          {canApproveAfterRejection ? (
            <div className="application-card__actions application-card__actions--revoke">
              <PrimaryIconButton
                text="Одобрить после отказа"
                icon={Check}
                className="application-card__button application-card__button--approve"
                onClick={() => setApproveDialogOpen(true)}
                disabled={loading}
              />
            </div>
          ) : null}
        </div>
      </article>

      <ConfirmDialog
        isOpen={approveDialogOpen}
        title="Одобрить после отказа?"
        description="Участник будет добавлен в турнир, заявка получит статус «Одобрено». Сетка пересоберётся, если не залочена."
        confirmText="Одобрить"
        cancelText="Закрыть"
        pendingConfirmText="Одобряем…"
        isConfirming={loading && approveDialogOpen}
        onCancel={() => {
          if (loading) return;
          setApproveDialogOpen(false);
        }}
        onConfirm={() => void confirmApproveAfterRejection()}
      />

      <ConfirmDialog
        isOpen={revokeDialogOpen}
        title="Отклонить после одобрения?"
        description="Участник будет снят с турнира, заявка получит статус «Отказано». Сетка пересоберётся, если не залочена."
        confirmText="Отклонить"
        cancelText="Закрыть"
        pendingConfirmText="Отклоняем…"
        isConfirming={loading && revokeDialogOpen}
        onCancel={() => {
          if (loading) return;
          setRevokeDialogOpen(false);
        }}
        onConfirm={() => void confirmRevokeAfterApproval()}
      />
    </Fragment>
  );
}
