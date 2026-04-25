import "@/styles/application/cards.css";

type ClubApplicationResultCardProps = {
  clubName: string;
  decision: "approved" | "rejected";
};

export default function ClubApplicationResultCard({
  clubName,
  decision,
}: ClubApplicationResultCardProps) {
  const decisionShortLabel = decision === "approved" ? "Одобрено" : "Отказано";

  return (
    <article className="application-card">
      <div className="application-card__result-head">
        <h3 className="application-card__title">Результат заявки на создание клуба</h3>
        <span
          className={`application-card__status-chip ${
            decision === "approved"
              ? "application-card__status-chip--approved"
              : "application-card__status-chip--rejected"
          }`}
        >
          {decisionShortLabel}
        </span>
      </div>
      <p className="application-card__text">
        Администраторы платформы рассмотрели вашу заявку на создание клуба{" "}
        {clubName}.
      </p>
    </article>
  );
}
