import Image from "next/image";
import { Globe, Mail, MapPin, Phone } from "lucide-react";
import AppBreadcrumbs from "@/components/layout/AppBreadcrumbs";
import AppSectionBand from "@/components/layout/AppSectionBand";
import type { User } from "@/types/user";

type ProfileHeaderBlockProps = {
  player: User;
  fullName: string;
};

function formatGenderLabel(gender?: string): string {
  if (!gender) return "—";
  if (gender === "male") return "Мужской";
  if (gender === "female") return "Женский";
  return "—";
}

export default function ProfileHeaderBlock({
  player,
  fullName,
}: ProfileHeaderBlockProps) {
  const fallbackAvatarSrc = `https://picsum.photos/seed/avatar-${player.id + 1}/800/800`;
  const userPhotoSrc = player.photoUrl?.trim() || "";
  const cueFedRatingEntry =
    player.ratings?.find((rating) =>
      rating.category?.toLowerCase().includes("cuefed"),
    ) ?? player.ratings?.[0];
  const cueFedSourceRating = cueFedRatingEntry?.rating ?? player.rating;
  const worldRank =
    cueFedRatingEntry?.rank != null && cueFedRatingEntry.rank > 0
      ? `#${cueFedRatingEntry.rank}`
      : "—";
  const cueFedRating =
    cueFedSourceRating > 0 ? cueFedSourceRating.toLocaleString("ru-RU") : "—";
  const genderLabel = formatGenderLabel(player.gender);

  return (
    <AppSectionBand
      className="app-section-band--profile"
      innerClassName="app-section-band__inner--profile"
    >
      <AppBreadcrumbs
        ariaLabel="Навигация по профилю"
        className="profile-header-block__breadcrumbs"
      />

      <div className="profile-header-block__content">
        <div className="profile-header-block__avatar-wrap">
          {userPhotoSrc ? (
            // Произвольный URL с бэка — без привязки к remotePatterns в next.config
            <img
              className="profile-header-block__avatar profile-header-block__avatar--user"
              src={userPhotoSrc}
              alt={fullName}
            />
          ) : (
            <Image
              className="profile-header-block__avatar"
              src={fallbackAvatarSrc}
              alt={fullName}
              fill
              sizes="(max-width: 960px) 100vw, min(240px, 100vw)"
              priority
            />
          )}
        </div>

        <div className="profile-header-block__main">
          <div className="profile-header-block__title-row">
            <h1 className="profile-header-block__name">{fullName}</h1>
          </div>

          <div className="profile-header-block__contacts" aria-label="Контакты">
            <span className="profile-header-block__contacts-item">
              <Globe
                size={13}
                className="profile-header-block__contacts-icon"
                aria-hidden
              />
              {player.country || "—"}
            </span>
            <span className="profile-header-block__contacts-item">
              <MapPin
                size={13}
                className="profile-header-block__contacts-icon"
                aria-hidden
              />
              {player.city || "—"}
            </span>
            <span className="profile-header-block__contacts-item">
              <Phone
                size={13}
                className="profile-header-block__contacts-icon"
                aria-hidden
              />
              {player.phone || "—"}
            </span>
            <span className="profile-header-block__contacts-item">
              <Mail
                size={13}
                className="profile-header-block__contacts-icon"
                aria-hidden
              />
              {player.email || "—"}
            </span>
          </div>
          <div className="profile-header-block__rating-highlights">
            <div>
              <div className="profile-header-block__caption">Рейтинг</div>
              <div className="profile-header-block__value">{cueFedRating}</div>
            </div>
            <div>
              <div className="profile-header-block__caption">Ранг</div>
              <div className="profile-header-block__value profile-header-block__value--gold">
                {worldRank}
              </div>
            </div>
            <div>
              <div className="profile-header-block__caption">Пол</div>
              <div className="profile-header-block__since">{genderLabel}</div>
            </div>
          </div>
        </div>

        <div className="profile-header-block__rating-highlights-mobile">
          <div>
            <div className="profile-header-block__caption">Рейтинг</div>
            <div className="profile-header-block__value">{cueFedRating}</div>
          </div>
          <div>
            <div className="profile-header-block__caption">Ранг</div>
            <div className="profile-header-block__value profile-header-block__value--gold">
              {worldRank}
            </div>
          </div>
          <div>
            <div className="profile-header-block__caption">Пол</div>
            <div className="profile-header-block__since">{genderLabel}</div>
          </div>
        </div>
      </div>
    </AppSectionBand>
  );
}
