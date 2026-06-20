import {
  APPLICATION_DATE_LABEL,
  formatApplicationProfileDate,
} from "@/utils/formatDate";
import {
  getLegalStatusPresentation,
  type LegalStatusDecision,
  type ProfileNotificationItem,
} from "@/services/profileBodyMapper";
import PrimaryButton from "@/components/button/PrimaryButton";
import "@/styles/application/cards.css";
import "@/styles/profile/ManagerInvitationsPanel.css";

type ApplicationNotificationCardProps = {
  title: string;
  notification: ProfileNotificationItem;
  decision: LegalStatusDecision;
  messagePrefix?: string;
  actionHref?: string;
  actionLabel?: string;
};

export default function ApplicationNotificationCard({
  title,
  notification,
  decision,
  messagePrefix,
  actionHref,
  actionLabel,
}: ApplicationNotificationCardProps) {
  const { chipClass, label } = getLegalStatusPresentation(decision);
  const noticeDate = formatApplicationProfileDate(notification.createdAt);

  return (
    <article className="application-card profile-legal-status-card profile-tournament-application-card">
      <div className="profile-tournament-application-card__body">
        <div className="manager-invitations-panel__top">
          <div className="manager-invitations-panel__main">
            <h3 className="manager-invitations-panel__card-title">{title}</h3>
          </div>
          <div className="manager-invitations-panel__rail">
            <span className={`application-card__status-chip ${chipClass}`}>{label}</span>
          </div>
        </div>
        <p className="application-card__text">
          {messagePrefix ? (
            <>
              {messagePrefix} <br /> {notification.message || "Заявка обработана администратором."}
            </>
          ) : (
            notification.message
          )}
        </p>
        {actionHref && actionLabel ? (
          <PrimaryButton
            href={actionHref}
            text={actionLabel}
            className="application-card__button application-card__button--approve profile-tournament-application-card__action"
          />
        ) : null}
      </div>
      {noticeDate ? (
        <div className="profile-legal-status-card__footer profile-tournament-application-card__footer">
          <span className="profile-tournament-application-card__footer-label">
            {APPLICATION_DATE_LABEL.decision}
          </span>
          <time dateTime={notification.createdAt}>{noticeDate}</time>
        </div>
      ) : null}
    </article>
  );
}
