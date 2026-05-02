import Link from "next/link";
import "@/styles/application/cards.css";

type TournamentApplicationResultCardProps = {
  tournamentId: number;
  tournamentSlug?: string;
  tournamentName?: string;
  organizerName?: string;
  status: "pending" | "approved" | "rejected";
};

const statusLabel: Record<TournamentApplicationResultCardProps["status"], string> = {
  pending: "Ожидание",
  approved: "Одобрено",
  rejected: "Отказано",
};

const statusChipClass: Record<TournamentApplicationResultCardProps["status"], string> = {
  pending: "application-card__status-chip--pending",
  approved: "application-card__status-chip--approved",
  rejected: "application-card__status-chip--rejected",
};

export default function TournamentApplicationResultCard({
  tournamentId,
  tournamentSlug,
  tournamentName,
  organizerName,
  status,
}: TournamentApplicationResultCardProps) {
  return (
    <article className="application-card">
      <div className="application-card__result-head">
        <h3 className="application-card__title">
          <Link href={`/tournaments/${tournamentSlug || tournamentId}`} className="application-card__link">
            {tournamentName ?? `Турнир #${tournamentId}`}
          </Link>
        </h3>
        <span className={`application-card__status-chip ${statusChipClass[status]}`}>
          {statusLabel[status]}
        </span>
      </div>
      {status === "pending" ? (
        <p className="application-card__text">Заявка на участие ожидает рассмотрения организаторами.</p>
      ) : (
        <p className="application-card__text">
          Организаторы{organizerName ? ` турнира (${organizerName})` : ""} рассмотрели вашу заявку на участие.
        </p>
      )}
    </article>
  );
}
