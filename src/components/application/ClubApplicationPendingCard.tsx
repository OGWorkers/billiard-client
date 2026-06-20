import {
  APPLICATION_DATE_LABEL,
  formatApplicationProfileDate,
} from "@/utils/formatDate";
import type { ClubApplication } from "@/types/club";
import "@/styles/application/cards.css";
import "@/styles/profile/ManagerInvitationsPanel.css";

type ClubApplicationPendingCardProps = {
  application: ClubApplication;
};

export default function ClubApplicationPendingCard({ application }: ClubApplicationPendingCardProps) {
  const submittedDate = formatApplicationProfileDate(application.createdAt);

  return (
    <article className="application-card profile-tournament-application-card">
      <div className="profile-tournament-application-card__body">
        <div className="manager-invitations-panel__top">
          <div className="manager-invitations-panel__main">
            <h3 className="application-card__title">Заявка на создание клуба «{application.name}»</h3>
          </div>
          <div className="manager-invitations-panel__rail">
            <span className="application-card__status-chip application-card__status-chip--pending">
              На проверке
            </span>
          </div>
        </div>
        <p className="application-card__text">
          {application.city}, {application.address}. Администратор проверит данные и примет решение.
        </p>
      </div>
      {submittedDate ? (
        <div className="profile-legal-status-card__footer profile-tournament-application-card__footer">
          <span className="profile-tournament-application-card__footer-label">
            {APPLICATION_DATE_LABEL.submitted}
          </span>
          <time dateTime={application.createdAt}>{submittedDate}</time>
        </div>
      ) : null}
    </article>
  );
}
