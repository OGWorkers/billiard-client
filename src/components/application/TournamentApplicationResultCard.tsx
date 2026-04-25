import "@/styles/application/cards.css";

type TournamentApplicationResultCardProps = {
  tournamentName: string;
  organizerName: string;
  decision: "approved" | "rejected";
};

export default function TournamentApplicationResultCard({
  tournamentName,
  organizerName,
  decision,
}: TournamentApplicationResultCardProps) {
  const decisionShortLabel = decision === "approved" ? "Одобрено" : "Отказано";

  return (
    <article className="application-card">
      <div className="application-card__result-head">
        <h3 className="application-card__title">Результат заявки на турнир</h3>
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
        Организаторы турнира {tournamentName} ({organizerName}) рассмотрели вашу
        заявку на участие.
      </p>
    </article>
  );
}
