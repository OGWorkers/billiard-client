"use client";

import Link from "next/link";

import { withNavigationFrom } from "@/components/BackLink";
import type { TournamentListItem } from "@/types/tournament";
import { tournamentStatusLabel } from "@/utils/tournamentStatus";
import { formatDateTime } from "@/utils/formatDate";

import "@/styles/TournamentListCard.css";


type TournamentListCardProps = {
  tournaments: TournamentListItem[];
  /** Проброс `from`/`id` в URL турнира (например, переход со страницы клуба). */
  navigationContext?: { from: string; id: string | number };
  offset?: number;
};

function statusModifier(status: string): string {
  if (status === "ongoing") return "tournament-glass-card--ongoing";
  if (status === "finished") return "tournament-glass-card--finished";
  return "tournament-glass-card--upcoming";
}

function IconPeople(props: { className?: string }) {
  return (
    <svg
      className={props.className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
  );
}

function IconBracketTree() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinejoin="round" aria-hidden>
      <rect x="2.25" y="3.5" width="7" height="6.25" rx="1.35" />
      <rect x="2.25" y="14.25" width="7" height="6.25" rx="1.35" />
      <rect x="14.25" y="8.25" width="7.5" height="7.5" rx="1.35" />
      <path d="M9.25 6.5H12v2h1.75M9.25 17.5H12v-2h1.75M14.25 12H12.5" />
    </svg>
  );
}

export default function TournamentListCard({ tournaments, navigationContext }: TournamentListCardProps) {
  const toDetails = (id: number) =>
    navigationContext
      ? withNavigationFrom(`/tournaments/${id}`, navigationContext)
      : `/tournaments/${id}`;

  const toBracket = (id: number) =>
    navigationContext
      ? withNavigationFrom(`/tournaments/${id}?tab=bracket`, navigationContext)
      : `/tournaments/${id}?tab=bracket`;

  return (
    <div className="tournament-glass-list" role="list">
      {tournaments.map((t) => (
        <article
          key={t.id}
          className={`card tournament-glass-card ${statusModifier(t.status)}`}
          role="listitem"
        >
          <Link href={toDetails(t.id)} className="tournament-glass-card__main">
            <div className="tournament-glass-card__status-block">
              <div className="tournament-glass-card__status-row">
                <span className="tournament-glass-card__status-dot" aria-hidden />
                <span className="tournament-glass-card__status-label">
                  {tournamentStatusLabel(t.status)}
                </span>
              </div>
              <time className="tournament-glass-card__start-date" dateTime={t.startDate}>
                {formatDateTime(t.startDate)}
              </time>
            </div>

            <div className="tournament-glass-card__lead">
              <h3 className="tournament-glass-card__title">{t.title}</h3>
              {t.description ? <p className="tournament-glass-card__desc">{t.description}</p> : null}
            </div>

            <div className="tournament-glass-card__place">
              <span>{t.club.country}</span>
              <span>{t.club.city}</span>
            </div>

            <div className="tournament-glass-card__org">
              <span className="tournament-glass-card__org-name">{t.club.name}</span>
            </div>

            <div className="tournament-glass-card__people">
              <IconPeople />
              <span>{t.participantsCount}</span>
            </div>
          </Link>

          <Link
            href={toBracket(t.id)}
            className="tournament-glass-card__bracket"
            aria-label={`Сетка турнира «${t.title}»`}
            title="Открыть сетку"
          >
            <IconBracketTree />
          </Link>
        </article>
      ))}
    </div>
  );
}
