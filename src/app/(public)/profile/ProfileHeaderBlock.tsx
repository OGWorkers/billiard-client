import Image from "next/image";
import AppBreadcrumbs from "@/components/layout/AppBreadcrumbs";
import AppSectionBand from "@/components/layout/AppSectionBand";
import type { User } from "@/types/user";
import { toApiAssetUrl } from "@/lib/apiAsset";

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

function formatUserTypeLabel(type?: string): string {
  if (!type) return "—";
  if (type === "juridical") return "Юридическое лицо";
  if (type === "physical") return "Физическое лицо";
  return "—";
}

export default function ProfileHeaderBlock({
  player,
  fullName,
}: ProfileHeaderBlockProps) {
  const fallbackAvatarSrc = `https://picsum.photos/seed/avatar-${player.id + 1}/800/800`;
  const userPhotoSrc = toApiAssetUrl(player.photoUrl);
  const cueFedRatingEntry =
    player.ratings?.find((rating) =>
      rating.category?.toLowerCase().includes("cuefed"),
    ) ?? player.ratings?.[0];
  const worldRank =
    cueFedRatingEntry?.rank != null && cueFedRatingEntry.rank > 0
      ? `#${cueFedRatingEntry.rank}`
      : "—";
  const genderLabel = formatGenderLabel(player.gender);
  const countryLabel = player.country || "—";
  const cityLabel = player.city || "—";
  const phoneStr =
    typeof player.phone === "string" ? player.phone.trim() : "";
  const emailStr =
    typeof player.email === "string" ? player.email.trim() : "";
  const showPhoneBlock = phoneStr.length > 0;
  const showEmailBlock = emailStr.length > 0;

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
            <Image
              className="profile-header-block__avatar profile-header-block__avatar--user"
              src={userPhotoSrc}
              alt={fullName}
              fill
              sizes="(max-width: 960px) 100vw, min(240px, 100vw)"
              priority
              unoptimized // Позволяет использовать любые внешние URL без настройки next.config.js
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
          <div className="profile-header-block__rating-highlights">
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
            <div>
              <div className="profile-header-block__caption">Страна</div>
              <div className="profile-header-block__since">{countryLabel}</div>
            </div>
            <div>
              <div className="profile-header-block__caption">Город</div>
              <div className="profile-header-block__since">{cityLabel}</div>
            </div>
            {showPhoneBlock ? (
              <div>
                <div className="profile-header-block__caption">Телефон</div>
                <div className="profile-header-block__since">{phoneStr}</div>
              </div>
            ) : null}
            {showEmailBlock ? (
              <div>
                <div className="profile-header-block__caption">Электронная почта</div>
                <div className="profile-header-block__since">{emailStr}</div>
              </div>
            ) : null}
            <div>
              <div className="profile-header-block__caption">Тип профиля</div>
              <div className="profile-header-block__since">{formatUserTypeLabel(player.type)}</div>
            </div>
          </div>
        </div>

        <div className="profile-header-block__rating-highlights-mobile">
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
          <div>
            <div className="profile-header-block__caption">Страна</div>
            <div className="profile-header-block__since">{countryLabel}</div>
          </div>
          <div>
            <div className="profile-header-block__caption">Город</div>
            <div className="profile-header-block__since">{cityLabel}</div>
          </div>
          {showPhoneBlock ? (
            <div>
              <div className="profile-header-block__caption">Телефон</div>
              <div className="profile-header-block__since">{phoneStr}</div>
            </div>
          ) : null}
          {showEmailBlock ? (
            <div>
              <div className="profile-header-block__caption">Электронная почта</div>
              <div className="profile-header-block__since">{emailStr}</div>
            </div>
          ) : null}
        </div>
      </div>
    </AppSectionBand>
  );
}
