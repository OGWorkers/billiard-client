"use client";

import AppImage from "@/components/media/AppImage";
import Link from "next/link";
import { Building2, MapPin } from "lucide-react";
import type { ClubListItem } from "@/types/club";
import { pluralFilialsLabel } from "@/utils/pluralFilials";
import { toApiAssetUrl } from "@/lib/apiAsset";

type ClubListCardProps = {
  club: ClubListItem;
  hrefBasePath: string;
};

export default function ClubListCard({ club, hrefBasePath }: ClubListCardProps) {
  const photoSrc = toApiAssetUrl(club.photoUrl) || `https://picsum.photos/seed/avatar-${club.id + 1}/640/640`;

  const showBranchBadge = club.branchCount > 1;

  return (
    <article className="club-list-card">
      <Link href={`${hrefBasePath}/${club.slug || club.id}`} className="club-list-card__link">
        <div className="club-list-card__media">
          <AppImage
            className="club-list-card__image"
            src={photoSrc}
            alt={club.name}
            width={640}
            height={360}
            sizes="(max-width: 900px) 100vw, (max-width: 1200px) 50vw, 420px"
          />
        </div>

        <div className="club-list-card__body">
          <h2 className="club-list-card__title">{club.name}</h2>

          <div className="club-list-card__meta">
            <div className="club-list-card__meta-line">
              <MapPin size={15} />
              <span className="club-list-card__meta-text">
                {club.displayCity}, {club.country}
              </span>
            </div>

            <div className="club-list-card__meta-line">
              <Building2 size={15} />
              <span className="club-list-card__meta-text">{club.displayAddress}</span>
            </div>
          </div>

          <div className="club-list-card__footer">
            {showBranchBadge ? (
              <span className="club-list-card__footer-meta">{pluralFilialsLabel(club.branchCount)}</span>
            ) : null}
            <span className="club-list-card__footer-link">Подробнее →</span>
          </div>
        </div>
      </Link>
    </article>
  );
}
