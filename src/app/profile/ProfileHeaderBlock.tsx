import Image from "next/image";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Building2, Globe, Mail, MapPin, Pen, Phone, UserRound } from "lucide-react";
import PrimaryButton from "@/components/button/PrimaryButton";
import Checkbox from "@/components/Сheckbox";
import AppBreadcrumbs from "@/components/AppBreadcrumbs";
import AppSectionBand from "@/components/AppSectionBand";
import type { User } from "@/types/user";
import { clubService } from "@/services/clubService";
import { ratingService } from "@/services/ratingService";

type ProfileHeaderBlockProps = {
  player: User;
  fullName: string;
  showEditProfileButton: boolean;
};

type ContactVisibilityFlags = Partial<{
  showPhone: boolean;
  showEmail: boolean;
  isPhonePublic: boolean;
  isEmailPublic: boolean;
  phoneVisible: boolean;
  emailVisible: boolean;
}>;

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
  const [clubNames, setClubNames] = useState<string>("—");
  const [worldRank, setWorldRank] = useState<string>("—");

  useEffect(() => {
    let cancelled = false;

    const loadClubs = async () => {
      try {
        const clubs = await clubService.getAll(player.id);
        if (cancelled) return;

        const names = clubs
          .map((club) => club.name?.trim())
          .filter((name): name is string => Boolean(name))
          .join(", ");

        setClubNames(names || "—");
      } catch {
        if (!cancelled) setClubNames("—");
      }
    };

    void loadClubs();
    return () => {
      cancelled = true;
    };
  }, [player.id]);

  useEffect(() => {
    let cancelled = false;

    const loadWorldRank = async () => {
      try {
        const players = await ratingService.getTop();
        if (cancelled) return;

        const rankIndex = players.findIndex((ratedPlayer) => ratedPlayer.id === player.id);
        setWorldRank(rankIndex >= 0 ? `#${rankIndex + 1}` : "—");
      } catch {
        if (!cancelled) setWorldRank("—");
      }
    };

    void loadWorldRank();
    return () => {
      cancelled = true;
    };
  }, [player.id]);

  const fallbackAvatarSrc = `https://picsum.photos/seed/avatar-${player.id + 1}/800/800`;
  const userPhotoSrc = player.photoUrl?.trim() || "";
  const genderLabel = player.gender === "male" ? "Мужской" : player.gender === "female" ? "Женский" : "—";
  const cueFedSourceRating =
    player.ratings?.find((rating) => rating.category?.toLowerCase().includes("cuefed"))?.rating ??
    player.ratings?.[0]?.rating ??
    player.rating;
  const worldRankNumber = worldRank.startsWith("#") ? worldRank.slice(1) : "—";
  const rankBadgeText = worldRankNumber !== "—" ? worldRankNumber : cueFedSourceRating > 0 ? String(cueFedSourceRating) : "—";
  const cueFedRating = cueFedSourceRating > 0 ? cueFedSourceRating.toLocaleString("ru-RU") : "—";
  const birthDate = formatDateLabel(player.birthDate);
  const visibility = player as User & ContactVisibilityFlags;
  const initialPhoneVisible = Boolean(visibility.showPhone ?? visibility.isPhonePublic ?? visibility.phoneVisible);
  const initialEmailVisible = Boolean(visibility.showEmail ?? visibility.isEmailPublic ?? visibility.emailVisible);
  const [isPhoneVisible, setIsPhoneVisible] = useState(initialPhoneVisible);
  const [isEmailVisible, setIsEmailVisible] = useState(initialEmailVisible);

  useEffect(() => {
    setIsPhoneVisible(initialPhoneVisible);
    setIsEmailVisible(initialEmailVisible);
  }, [initialPhoneVisible, initialEmailVisible, player.id]);

  return (
    <AppSectionBand className="app-section-band--profile" innerClassName="app-section-band__inner--profile">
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
            </div>

            <div className="profile-header-block__contacts" aria-label="Контакты и клуб">
              <span className="profile-header-block__contacts-item">
                <Globe size={13} className="profile-header-block__contacts-icon" aria-hidden />
                {player.country || "—"}
              </span>
              <span className="profile-header-block__contacts-item">
                <MapPin size={13} className="profile-header-block__contacts-icon" aria-hidden />
                {player.city || "—"}
              </span>
              <span className="profile-header-block__contacts-item">
                <Building2 size={13} className="profile-header-block__contacts-icon" aria-hidden />
                {clubNames}
              </span>
              <span className="profile-header-block__contacts-item">
                <UserRound size={13} className="profile-header-block__contacts-icon" aria-hidden />
                {genderLabel}
              </span>
              {isPhoneVisible ? (
                <span className="profile-header-block__contacts-item">
                  <Phone size={13} className="profile-header-block__contacts-icon" aria-hidden />
                  {player.phone || "—"}
                </span>
              ) : null}
              {isEmailVisible ? (
                <span className="profile-header-block__contacts-item">
                  <Mail size={13} className="profile-header-block__contacts-icon" aria-hidden />
                  {player.email || "—"}
                </span>
              ) : null}
            </div>
            <div className="profile-header-block__rating-highlights">
              <div>
                <div className="profile-header-block__caption">Рейтинг</div>
                <div className="profile-header-block__value">{cueFedRating}</div>
              </div>
              <div>
                <div className="profile-header-block__caption">Ранг</div>
                <div className="profile-header-block__value profile-header-block__value--gold">{worldRank}</div>
              </div>
              <div>
                <div className="profile-header-block__caption">Дата рождения</div>
                <div className="profile-header-block__since">{birthDate}</div>
              </div>
            </div>
          </div>

          <div className="profile-header-block__actions">
            {showEditProfileButton ? (
              <PrimaryButton
                text="Редактировать"
                buttonIcon={Pen}
                className="profile-header-block__edit-button"
                onClick={() => router.push("/profile/update")}
              />
            ) : null}
            {/* <div className="profile-header-block__visibility-controls" aria-label="Настройки видимости контактов">
              <Checkbox label="Показывать телефон" checked={isPhoneVisible} onChange={setIsPhoneVisible} />
              <Checkbox label="Показывать email" checked={isEmailVisible} onChange={setIsEmailVisible} />
            </div> */}
          </div>
        </div>
    </AppSectionBand>
    
  );
}
