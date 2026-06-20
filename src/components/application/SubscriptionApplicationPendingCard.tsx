import PrimaryButton from "@/components/button/PrimaryButton";
import {
  APPLICATION_DATE_LABEL,
  formatApplicationProfileDate,
} from "@/utils/formatDate";
import type {
  JuridicalApplication,
  SubscriptionApplicationStatus,
} from "@/types/subscription";
import "@/styles/application/cards.css";
import "@/styles/profile/ManagerInvitationsPanel.css";

type StatusPresentation = {
  chipLabel: string;
  chipClass: string;
  hint: string;
  actionHref: string;
  actionText: string;
};

function resolveStatusPresentation(
  status: SubscriptionApplicationStatus,
  plan?: JuridicalApplication["plan"],
): StatusPresentation {
  switch (status) {
    case "awaiting_payment":
      return {
        chipLabel: "Ожидает оплаты",
        chipClass: "application-card__status-chip--pending",
        hint: "Данные одобрены. Оплатите подписку по QR-коду и нажмите «Я оплатил».",
        actionHref: "/profile/subscription?plan=paid",
        actionText: "Оплатить по QR",
      };
    case "payment_pending":
      return {
        chipLabel: "Проверка оплаты",
        chipClass: "application-card__status-chip--pending",
        hint: "Оплата передана администратору. Обычно проверка занимает до одного рабочего дня.",
        actionHref: "/profile/subscription",
        actionText: "К подписке",
      };
    case "payment_rejected":
      return {
        chipLabel: "Оплата не подтверждена",
        chipClass: "application-card__status-chip--rejected",
        hint: "Администратор не нашёл перевод. Повторите оплату по QR-коду.",
        actionHref: "/profile/subscription?plan=paid",
        actionText: "Повторить оплату",
      };
    case "pending":
    case "pending_review":
    default:
      return {
        chipLabel: "На проверке",
        chipClass: "application-card__status-chip--pending",
        hint:
          plan === "trial"
            ? "После одобрения данных пробный период активируется автоматически."
            : plan === "paid"
              ? "После одобрения данных откроется оплата по QR-коду."
              : "Администратор проверит данные организации и примет решение.",
        actionHref: "/profile/subscription",
        actionText: "К подписке",
      };
  }
}

export default function SubscriptionApplicationPendingCard({
  application,
}: {
  application: JuridicalApplication;
}) {
  const submittedDate = formatApplicationProfileDate(application.createdAt);
  const orgLabel = application.organizationName.trim() || "организатора";
  const presentation = resolveStatusPresentation(application.status, application.plan);

  return (
    <article className="application-card profile-tournament-application-card manager-invitations-panel__card">
      <div className="manager-invitations-panel__top">
        <div className="manager-invitations-panel__main">
          <h3 className="manager-invitations-panel__card-title">Оформление подписки</h3>
          <p className="application-card__meta">{orgLabel}</p>
          <p className="application-card__text">{presentation.hint}</p>
        </div>
        <div className="manager-invitations-panel__rail">
          <span
            className={`application-card__status-chip ${presentation.chipClass}`}
          >
            {presentation.chipLabel}
          </span>
          <div className="manager-invitations-panel__actions">
            <PrimaryButton
              href={presentation.actionHref}
              text={presentation.actionText}
              className="application-card__button application-card__button--approve"
            />
          </div>
        </div>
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
