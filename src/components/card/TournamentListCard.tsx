"use client";

import Link from "next/link";

import type { TournamentListItem } from "@/types/tournament";
import { tournamentStatusLabel } from "@/utils/tournamentStatus";
import { getTournamentVenueLocation } from "@/utils/tournamentVenue";
import { formatDateTime } from "@/utils/formatDate";
import { MapPin, Calendar, Users } from "lucide-react";
import AppImage from "@/components/media/AppImage";
import TournamentCoverPlaceholder from "@/components/tournament/TournamentCoverPlaceholder";
import { toApiAssetUrl } from "@/lib/apiAsset";
import { getBilliardTypeLabel, getTournamentScaleLabel } from "@/utils/tournamentMeta";

import "@/styles/tournaments/TournamentListCard.css";

type TournamentListCardProps = {
  tournaments: TournamentListItem[];
  isAdmin?: boolean;
};

export default function TournamentListCard({
  tournaments,
  isAdmin = false,
}: TournamentListCardProps) {
  // const participantsLimit = 10;

  return (
    <div className="tournaments-page__grid">
      {tournaments.map((t) => {
        const safeParticipants = Math.max(0, t.participantsCount);
        // const clampedParticipants = Math.min(
        //   safeParticipants,
        //   participantsLimit,
        // );
        // const fillPercent = Math.round(
        //   (clampedParticipants / participantsLimit) * 100,
        // );
        // const isFull = safeParticipants >= participantsLimit;
        const detailsHref = isAdmin
          ? `/admin/tournaments/${t.id}`
          : `/tournaments/${t.slug || t.id}`;

        const coverSrc = toApiAssetUrl(t.coverUrl?.trim());

        return (
          <Link
            key={t.id}
            href={detailsHref}
            className="tournaments-page__card group"
          >
            <div className="tournaments-page__card-media" style={{ minHeight: "10rem" }}>
              <div className="tournament-image-wrapper" style={{ minHeight: 160, maxHeight: 230 }}>
                {coverSrc ? (
                  <>
                    <AppImage
                      src={coverSrc}
                      alt=""
                      width={960}
                      height={540}
                      sizes="(max-width: 930px) 100vw, 200px"
                      className="tournaments-page__card-image object-cover"
                      unoptimized
                    />
                    <div className="tournament-image-overlay" aria-hidden />
                  </>
                ) : (
                  <TournamentCoverPlaceholder variant="card" />
                )}
              </div>
            </div>

            <div className="tournaments-page__card-body">
              <div className="tournaments-page__card-body-title">
                <h3 className="tournaments-page__card-title">{t.title}</h3>
                <div className="tournaments-page__card-title-info">
                  <span
                    className={`tournaments-page__badge tournaments-page__badge--${t.status}`}
                  >
                    {tournamentStatusLabel(t.status)}
                  </span>

                  <span className="tournaments-page__badge tournaments-page__badge--discipline">
                    {getBilliardTypeLabel(t.billiardType)}
                  </span>

                  <span className="tournaments-page__badge tournaments-page__badge--discipline">
                    {getTournamentScaleLabel(t.scale)}
                  </span>
                </div>
              </div>
              <div className="tournaments-page__card-body-subtitle">
                <div className="tournaments-page__card-body-info">

                  <div className="tournaments-page__meta-line">
                    <MapPin size={15} />
                    <span>
                      {getTournamentVenueLocation(t)}
                      {t.club.country
                        ? ` · ${t.club.country}`
                        : ""}
                    </span>
                  </div>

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
