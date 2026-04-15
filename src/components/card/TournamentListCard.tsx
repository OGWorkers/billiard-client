"use client";

import Link from "next/link";

import { withNavigationFrom } from "@/components/BackLink";
import type { TournamentListItem } from "@/types/tournament";
import { tournamentStatusLabel } from "@/utils/tournamentStatus";
import { formatDateTime } from "@/utils/formatDate";
import { MapPin, Calendar, Users } from "lucide-react";
import AppImage from "@/components/AppImage";

import "@/styles/TournamentListCard.css";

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

  return (
    <div className="tournaments-page__grid">
      {tournaments.map((t) => (
        <Link
          key={t.id}
          href={`/tournaments/${t.id}`}
          className="tournaments-page__card group"
        >
          <div className="tournaments-page__card-media flex items-center justify-center overflow-hidden">
            <div className="tournaments-page__card-media-info">
              {/* статус */}
              <span
                className={`tournaments-page__badge tournaments-page__badge--${t.status}`}
              >
                {tournamentStatusLabel(t.status)}
              </span>

              {/* вместо discipline — город */}
              <span className="tournaments-page__badge tournaments-page__badge--discipline">
                Снукер
              </span>
            </div>
            <AppImage
              src={`https://picsum.photos/seed/avatar-${t.id + 1}/800/800`} //{t.photoUrl}
              alt="Tournament image"
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            />
          </div>

          <div className="tournaments-page__card-body">
            {/* title */}
            <h3 className="tournaments-page__card-title">{t.title}</h3>

            {/* вместо type — страна */}
            <span className="tournaments-page__card-type">
              {t.club.country}
            </span>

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

            {/* прогресс (псевдо, тк нет maxParticipants) */}
            <div className="tournaments-page__progress">
              <div className="tournaments-page__progress-label">
                <div className="tournaments-page__progress-label-players">                
                  <Users size={15} />
                  <span>{t.participantsCount}/10 участников</span></div>
                <span>-%</span>
              </div>
              <div className="tournaments-page__progress-track">
                <div
                  className="tournaments-page__progress-fill"
                  style={{ width: "50%" }} // заглушка
                />
              </div>
            </div>

            {/* футер */}
            <div className="tournaments-page__card-footer">
              <span>{t.club.name}</span>
              <span>View →</span>
            </div>
          </div>
        </Link>
      ))}
    </div>
  );
}
