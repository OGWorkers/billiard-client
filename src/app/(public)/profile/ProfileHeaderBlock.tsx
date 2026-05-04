"use client";

import { memo, useMemo } from "react";
import { usePathname } from "next/navigation";
import AppBreadcrumbs from "@/components/layout/AppBreadcrumbs";
import type { BreadcrumbItem } from "@/components/layout/AppBreadcrumbs";
import AppSectionBand from "@/components/layout/AppSectionBand";
import LoadingSkeleton from "@/components/feedback/LoadingSkeleton";
import { UserAvatar } from "@/components/user/UserAvatar";
import type { User } from "@/types/user";
import { useProfileHeaderViewModel } from "@/hooks/useProfileHeaderViewModel";
import type { ProfileHeaderViewModel } from "@/services/profileHeaderMapper";
import "./profile.css";

type ProfileHeaderBlockProps = {
  player: User;
  fullName: string;
  isLoading?: boolean;
  errorMessage?: string | null;
};

const ProfileHeaderAvatar = memo(function ProfileHeaderAvatar({
  player,
  displayName,
}: {
  player: User;
  displayName: string;
}) {
  return (
    <div className="profile-header-block__avatar-wrap">
      <UserAvatar photoUrl={player.photoUrl} alt={displayName} variant="header" priority />
    </div>
  );
});

const ProfileHeaderMetaGrid = memo(function ProfileHeaderMetaGrid({
  model,
  className,
}: {
  model: ProfileHeaderViewModel;
  className: string;
}) {
  const {
    worldRank,
    genderLabel,
    countryLabel,
    cityLabel,
    phoneStr,
    emailStr,
    showPhoneBlock,
    showEmailBlock,
    userTypeLabel,
  } = model;

  return (
    <div className={className}>
      <div>
        <div className="profile-header-block__caption">Ранг</div>
        <div className="profile-header-block__value profile-header-block__value--gold">{worldRank}</div>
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
        <div className="profile-header-block__since">{userTypeLabel}</div>
      </div>
    </div>
  );
});

function ProfileHeaderBandSkeleton() {
  return (
    <AppSectionBand
      className="app-section-band--profile"
      innerClassName="app-section-band__inner--profile"
    >
      <div className="profile-header-block__content player-profile__skeleton-header" aria-busy>
        <div className="player-profile__skeleton-avatar" />
        <div className="player-profile__skeleton-main">
          <LoadingSkeleton lines={2} />
        </div>
      </div>
    </AppSectionBand>
  );
}

function ProfileHeaderBlockInner({
  player,
  fullName,
  isLoading = false,
  errorMessage = null,
}: ProfileHeaderBlockProps) {
  const pathname = usePathname();
  const model = useProfileHeaderViewModel(player, fullName);

  const profileBreadcrumbItems = useMemo((): BreadcrumbItem[] | undefined => {
    if (!/^\/profile\/\d+\/?$/.test(pathname)) return undefined;
    return [
      { label: "Главная", href: "/" },
      { label: "Рейтинг", href: "/rating" },
      { label: model.displayName },
    ];
  }, [pathname, model.displayName]);

  if (isLoading) {
    return <ProfileHeaderBandSkeleton />;
  }

  return (
    <AppSectionBand
      className="app-section-band--profile"
      innerClassName="app-section-band__inner--profile"
    >
      <AppBreadcrumbs
        items={profileBreadcrumbItems}
        ariaLabel="Навигация по профилю"
        className="profile-header-block__breadcrumbs"
      />

      {errorMessage ? (
        <p className="profile-page__status profile-page__status--error" role="alert">
          {errorMessage}
        </p>
      ) : null}

      <div className="profile-header-block__content">
        <ProfileHeaderAvatar player={player} displayName={model.displayName} />

        <div className="profile-header-block__main">
          <div className="profile-header-block__title-row">
            <h1 className="profile-header-block__name">{model.displayName}</h1>
          </div>
          <ProfileHeaderMetaGrid
            model={model}
            className="profile-header-block__rating-highlights"
          />
        </div>

        <ProfileHeaderMetaGrid
          model={model}
          className="profile-header-block__rating-highlights-mobile"
        />
      </div>
    </AppSectionBand>
  );
}

export default memo(ProfileHeaderBlockInner);
