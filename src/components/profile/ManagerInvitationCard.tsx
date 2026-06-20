import Link from "next/link";
import PrimaryButton from "@/components/button/PrimaryButton";
import {
  APPLICATION_DATE_LABEL,
  formatApplicationProfileDateOrDash,
} from "@/utils/formatDate";
import type { ManagerInvitation } from "@/types/managerInvitation";
import "@/styles/application/cards.css";
import "@/styles/profile/ManagerInvitationsPanel.css";

function formatPerson(inv: ManagerInvitation, role: "sender" | "recipient"): string {
  const p = role === "sender" ? inv.sender : inv.recipient;
  const fb = role === "sender" ? inv.senderId : inv.recipientId;
  if (p?.lastName || p?.firstName) {
    return [p.lastName, p.firstName].filter(Boolean).join(" ");
  }
  return `Пользователь #${fb}`;
}

function isExpired(iso: string): boolean {
  const t = Date.parse(iso);
  return Number.isFinite(t) ? t < Date.now() : false;
}

function isInvitationApproved(status: ManagerInvitation["status"]): boolean {
  const s = String(status).toLowerCase();
  return s === "accepted" || s === "approved";
}

type ManagerInvitationCardProps = {
  invitation: ManagerInvitation;
  direction: "incoming" | "outgoing";
  actingId: number | null;
  onRespond?: (id: number, action: "approved" | "rejected") => void;
  onCancel?: (id: number) => void;
};

export default function ManagerInvitationCard({
  invitation: inv,
  direction,
  actingId,
  onRespond,
  onCancel,
}: ManagerInvitationCardProps) {
  const isIncoming = direction === "incoming";
  const isPending = inv.status === "pending";
  const expired = isPending && isExpired(inv.expiresAt);
  const busy = actingId === inv.id;

  if (isPending && isIncoming) {
    return (
      <article className="application-card manager-invitations-panel__card">
        <div className="manager-invitations-panel__top">
          <div className="manager-invitations-panel__main">
            <h4 className="manager-invitations-panel__card-title">Входящее приглашение</h4>
            <p className="manager-invitations-panel__line">
              Клуб:{" "}
              <Link href={`/club/${inv.clubSlug || inv.clubId}`} className="manager-invitations-panel__link">
                {inv.clubName}
              </Link>
            </p>
            <p className="manager-invitations-panel__line">От: {formatPerson(inv, "sender")}</p>
          </div>
          <div className="manager-invitations-panel__rail">
            <span className="application-card__status-chip application-card__status-chip--pending">
              Ожидание
            </span>
            <div className="manager-invitations-panel__actions">
              <PrimaryButton
                text={busy ? "…" : "Отклонить"}
                onClick={() => onRespond?.(inv.id, "rejected")}
                disabled={busy}
                className="application-card__button application-card__button--decline"
              />
              <PrimaryButton
                text={busy ? "…" : "Принять"}
                onClick={() => onRespond?.(inv.id, "approved")}
                disabled={expired || busy}
                className="application-card__button application-card__button--approve"
              />
            </div>
          </div>
        </div>
        <div className="manager-invitations-panel__footer">
          <div className="profile-tournament-application-card__footer">
            <span className="profile-tournament-application-card__footer-label">
              {APPLICATION_DATE_LABEL.validUntil}
              {expired ? " (срок истёк)" : ""}
            </span>
            <time
              className={expired ? "manager-invitations-panel__footer--expired" : undefined}
              dateTime={inv.expiresAt}
            >
              {formatApplicationProfileDateOrDash(inv.expiresAt)}
            </time>
          </div>
        </div>
      </article>
    );
  }

  if (isPending && !isIncoming) {
    return (
      <article className="application-card manager-invitations-panel__card">
        <div className="manager-invitations-panel__top">
          <div className="manager-invitations-panel__main">
            <h4 className="manager-invitations-panel__card-title">Приглашение руководителю</h4>
            <p className="manager-invitations-panel__line">
              Клуб:{" "}
              <Link href={`/club/${inv.clubSlug || inv.clubId}`} className="manager-invitations-panel__link">
                {inv.clubName}
              </Link>
            </p>
            <p className="manager-invitations-panel__line">Кому: {formatPerson(inv, "recipient")}</p>
          </div>
          <div className="manager-invitations-panel__rail">
            <span className="application-card__status-chip application-card__status-chip--pending">
              Ожидание
            </span>
            <div className="manager-invitations-panel__actions">
              <PrimaryButton
                text={busy ? "…" : "Отменить"}
                onClick={() => onCancel?.(inv.id)}
                disabled={busy}
                className="application-card__button application-card__button--decline manager-invitations-panel__cancel-invite"
              />
            </div>
          </div>
        </div>
        <div className="manager-invitations-panel__footer">
          <div className="profile-tournament-application-card__footer">
            <span className="profile-tournament-application-card__footer-label">
              {APPLICATION_DATE_LABEL.validUntil}
            </span>
            <time dateTime={inv.expiresAt}>
              {formatApplicationProfileDateOrDash(inv.expiresAt)}
            </time>
          </div>
        </div>
      </article>
    );
  }

  const approved = isInvitationApproved(inv.status);

  return (
    <article className="application-card manager-invitations-panel__card">
      <div className="manager-invitations-panel__top">
        <div className="manager-invitations-panel__main">
          <h4 className="manager-invitations-panel__card-title">
            {isIncoming ? "Входящее приглашение" : "Приглашение руководителю"}
          </h4>
          <p className="manager-invitations-panel__line">
            Клуб:{" "}
            <Link href={`/club/${inv.clubSlug || inv.clubId}`} className="manager-invitations-panel__link">
              {inv.clubName}
            </Link>
          </p>
          <p className="manager-invitations-panel__line">
            {isIncoming ? `От: ${formatPerson(inv, "sender")}` : `Кому: ${formatPerson(inv, "recipient")}`}
          </p>
        </div>
        <div className="manager-invitations-panel__rail">
          <span
            className={`application-card__status-chip ${
              approved ? "application-card__status-chip--approved" : "application-card__status-chip--rejected"
            }`}
          >
            {isIncoming
              ? approved
                ? "Принято"
                : "Отклонено"
              : approved
                ? "Принято"
                : "Отменено"}
          </span>
        </div>
      </div>
      <div className="manager-invitations-panel__footer">
        <div className="profile-tournament-application-card__footer">
          <span className="profile-tournament-application-card__footer-label">
            {APPLICATION_DATE_LABEL.decision}
          </span>
          <time dateTime={inv.updatedAt}>{formatApplicationProfileDateOrDash(inv.updatedAt)}</time>
        </div>
      </div>
    </article>
  );
}
