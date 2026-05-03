import Link from "next/link";
import {
  APPLICATION_DATE_LABEL,
  formatApplicationProfileDate,
} from "@/utils/formatDate";
import type { TournamentApplicationStatus } from "@/types/tournament";
import "@/styles/application/cards.css";
import "@/styles/profile/ManagerInvitationsPanel.css";

type TournamentApplicationResultCardProps = {
  tournamentId: number;
  tournamentSlug?: string;
  tournamentName?: string;
  status: TournamentApplicationStatus;
  createdAt: string;
  updatedAt?: string;
};

const statusLabel: Record<TournamentApplicationStatus, string> = {
  pending: "Ожидание",
  approved: "Одобрено",
  rejected: "Отказано",
  cancelled: "Отменено",
};

const statusChipClass: Record<TournamentApplicationStatus, string> = {
  pending: "application-card__status-chip--pending",
  approved: "application-card__status-chip--approved",
  rejected: "application-card__status-chip--rejected",
  cancelled: "application-card__status-chip--cancelled",
};

function resolveFooterDate(
  status: TournamentApplicationStatus,
  createdAt: string,
  updatedAt?: string,
): { iso: string; label: string } | null {
  if (status === "pending") {
    if (!formatApplicationProfileDate(createdAt)) return null;
    return { iso: createdAt, label: APPLICATION_DATE_LABEL.submitted };
  }
  if (status === "cancelled") {
    if (!formatApplicationProfileDate(createdAt)) return null;
    return { iso: createdAt, label: APPLICATION_DATE_LABEL.sent };
  }
  const decisionIso = updatedAt?.trim() ? updatedAt : createdAt;
  if (!formatApplicationProfileDate(decisionIso)) return null;
  return { iso: decisionIso, label: APPLICATION_DATE_LABEL.decision };
}

export default function TournamentApplicationResultCard({
  tournamentId,
  tournamentSlug,
  tournamentName,
  status,
  createdAt,
  updatedAt,
}: TournamentApplicationResultCardProps) {
  const footer = resolveFooterDate(status, createdAt, updatedAt);
  const title = tournamentName ?? `Турнир #${tournamentId}`;

  return (
    <article className="application-card profile-tournament-application-card">
      <div className="profile-tournament-application-card__body">
        <div className="manager-invitations-panel__top">
          <div className="manager-invitations-panel__main">
            <h3 className="application-card__title">
              <Link href={`/tournaments/${tournamentSlug || tournamentId}`} className="application-card__link">
                {title}
              </Link>
            </h3>
          </div>
          <div className="manager-invitations-panel__rail">
            <span className={`application-card__status-chip ${statusChipClass[status]}`}>
              {statusLabel[status]}
            </span>
          </div>
        </div>
        {status === "pending" ? (
          <p className="application-card__text">
            Заявка на участие ожидает рассмотрения организаторами.
          </p>
        ) : status === "cancelled" ? (
          <p className="application-card__text">Вы отменили заявку. При необходимости можно подать новую.</p>
        ) : (
          <p className="application-card__text">
            Организаторы рассмотрели вашу заявку на участие.
          </p>
        )}
      </div>
      {footer ? (
        <div className="profile-legal-status-card__footer profile-tournament-application-card__footer">
          <span className="profile-tournament-application-card__footer-label">{footer.label}</span>
          <time dateTime={footer.iso}>{formatApplicationProfileDate(footer.iso) ?? ""}</time>
        </div>
      ) : null}
    </article>
  );
}
