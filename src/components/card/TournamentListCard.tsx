"use client";

import Link from "next/link";

import { withNavigationFrom } from "@/components/layout/BackLink";
import type { TournamentListItem } from "@/types/tournament";
import { tournamentStatusLabel } from "@/utils/tournamentStatus";
import { formatDateTime } from "@/utils/formatDate";
import { MapPin, Calendar, Users } from "lucide-react";
import AppImage from "@/components/media/AppImage";

import "@/styles/tournaments/TournamentListCard.css";

type TournamentListCardProps = {
  tournaments: TournamentListItem[];
  /** Проброс `from`/`id` в URL турнира (например, переход со страницы клуба). */
  navigationContext?: { from: string; id: string | number };
  offset?: number;
};

export default function TournamentListCard({
  tournaments,
  navigationContext,
}: TournamentListCardProps) {
  const participantsLimit = 10;

  return (
    <div className="tournaments-page__grid">
      {tournaments.map((t) => {
        const safeParticipants = Math.max(0, t.participantsCount);
        const clampedParticipants = Math.min(
          safeParticipants,
          participantsLimit,
        );
        const fillPercent = Math.round(
          (clampedParticipants / participantsLimit) * 100,
        );
        const isFull = safeParticipants >= participantsLimit;

        return (
          <Link
            key={t.id}
            href={`/tournaments/${t.id}`}
            className="tournaments-page__card group"
          >
            <div className="tournaments-page__card-media">
              <div className="tournament-image-wrapper">
                <AppImage
                  src={`https://picsum.photos/seed/avatar-${t.id + 1}/800/800`} //{t.photoUrl}
                  alt="Tournament image"
                  className="tournaments-page__card-image w-full h-full object-cover"
                />
                <div className="tournament-image-overlay" />
              </div>
            </div>

            <div className="tournaments-page__card-body">
              <div className="tournaments-page__card-body-title">
                {/* title */}
                <h3 className="tournaments-page__card-title">{t.title}</h3>
                <div className="tournaments-page__card-title-info">
                  {/* статус */}
                  <span
                    className={`tournaments-page__badge tournaments-page__badge--${t.status}`}
                  >
                    {tournamentStatusLabel(t.status)}
                  </span>

                  {/* вместо discipline — город */}
                  <span className="tournaments-page__badge tournaments-page__badge--discipline">
                    Рус. бильярд
                  </span>
                </div>
              </div>
              <div className="tournaments-page__card-body-subtitle">
                <div className="tournaments-page__card-body-info">

                  {/* локация */}
                  <div className="tournaments-page__meta-line">
                    <MapPin size={15} />
                    <span>
                      {t.club.city}, {t.club.country}
                    </span>
                  </div>

                  {/* даты */}
                  <div className="tournaments-page__meta-line">
                    <Calendar size={15} />
                    <span>
                      {formatDateTime(t.startDate)}
                      {t.endDate && t.startDate !== t.endDate
                        ? ` – ${formatDateTime(t.endDate)}`
                        : ""}
                    </span>
                  </div>

                  <div className="tournaments-page__meta-line">
                    <Users size={15} />
                    <span>{safeParticipants} участников</span>
                  </div>

                  {/* <div className="tournaments-page__progress">
                <div className="tournaments-page__progress-label">
                  <div className="tournaments-page__progress-label-players">
                    <Users size={15} />
                    <span>
                      {safeParticipants}/{participantsLimit} участников
                    </span>
                  </div>
                  <span>{fillPercent}%</span>
                </div>
                <div className="tournaments-page__progress-track">
                  <div
                    className={`tournaments-page__progress-fill ${
                      isFull
                        ? "tournaments-page__progress-fill--full"
                        : "tournaments-page__progress-fill--default"
                    }`}
                    style={{ width: `${fillPercent}%` }}
                  />
                </div>
              </div> */}
                </div>

                {/* футер */}
                <div className="tournaments-page__card-footer">
                  <span>{t.club.name}</span>
                  <span>Подробнее →</span>
                </div>
              </div>
            </div>
          </Link>
        );
      })}
    </div>
  );
}
