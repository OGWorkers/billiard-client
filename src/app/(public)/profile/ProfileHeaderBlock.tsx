import Image from "next/image";
import { useRouter } from "next/navigation";
import { Globe, Mail, MapPin, Pen, Phone, Settings } from "lucide-react";
import AppBreadcrumbs from "@/components/layout/AppBreadcrumbs";
import AppSectionBand from "@/components/layout/AppSectionBand";
import type { User } from "@/types/user";
import SecondaryIconButton from "@/components/button/SecondaryIconButton";
import IconButton from "@/components/button/IconButton";

type ProfileHeaderBlockProps = {
  player: User;
  fullName: string;
  showEditProfileButton: boolean;
};

function formatDateLabel(dateValue?: string): string {
  if (!dateValue) return "—";
  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) {
    const isoDatePart = dateValue.match(/^\d{4}-\d{2}-\d{2}/)?.[0];
    if (!isoDatePart) return "—";
    const [year, month, day] = isoDatePart.split("-");
    return `${day}.${month}.${year}`;
  }
  return new Intl.DateTimeFormat("ru-RU", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(date);
}

export default function ProfileHeaderBlock({
  player,
  fullName,
  showEditProfileButton,
}: ProfileHeaderBlockProps) {
  const router = useRouter();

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
  const birthDate = formatDateLabel(player.birthDate);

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
            {/* <div className="profile-header-block__badges">
                <span className="badge-discipline profile-header-block__badge profile-header-block__badge--pool">POOL</span>
                <span className="badge-discipline profile-header-block__badge profile-header-block__badge--master">
                  GRAND MASTER
                </span>
                <span className="badge-discipline profile-header-block__badge profile-header-block__badge--country">
                  {countryCode}
                </span>
              </div> */}
            <div className="profile-header-block__actions">
              {showEditProfileButton ? (
                <IconButton
                  icon={Settings}
                  iconSize={20}
                  className="profile-header-block__edit-button"
                  onClick={() => router.push("/profile/update")}
                />
              ) : null}
            </div>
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
              <div className="profile-header-block__caption">Дата рождения</div>
              <div className="profile-header-block__since">{birthDate}</div>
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
            <div className="profile-header-block__caption">Дата рождения</div>
            <div className="profile-header-block__since">{birthDate}</div>
          </div>
        </div>
      </div>
    </AppSectionBand>
  );
}
