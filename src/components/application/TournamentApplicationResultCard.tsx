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
  const decisionLabel =
    decision === "approved" ? "Ваша заявка одобрена." : "Ваша заявка отклонена.";

  return (
    <article className="application-card">
      <h3 className="application-card__title">Результат заявки на турнир</h3>
      <p className="application-card__text">
        Организаторы турнира {tournamentName} ({organizerName}) рассмотрели вашу
        заявку на участие.
      </p>
      <p className="application-card__meta">{decisionLabel}</p>
    </article>
  );
}
