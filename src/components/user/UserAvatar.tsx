"use client";

import Image from "next/image";
import { CircleUser } from "lucide-react";
import { toApiAssetUrl } from "@/lib/apiAsset";
import "./user-avatar.css";

export type UserAvatarVariant = "table" | "header" | "settings" | "clubManager" | "winner";

const HEADER_SIZES = "(max-width: 960px) 100vw, min(240px, 100vw)";

type Props = {
  photoUrl?: string | null;
  alt: string;
  variant: UserAvatarVariant;
  priority?: boolean;
};

export function UserAvatar({ photoUrl, alt, variant, priority }: Props) {
  const src = toApiAssetUrl(photoUrl);

  if (src) {
    if (variant === "table") {
      return (
        <Image
          src={src}
          alt={alt}
          className="player-table__avatar"
          width={34}
          height={34}
          unoptimized
        />
      );
    }
    if (variant === "header") {
      return (
        <Image
          className="profile-header-block__avatar profile-header-block__avatar--user"
          src={src}
          alt={alt}
          fill
          sizes={HEADER_SIZES}
          priority={priority}
          unoptimized
        />
      );
    }
    if (variant === "clubManager") {
      return (
        <Image
          className="club-page__manager-img"
          src={src}
          alt={alt}
          width={88}
          height={88}
          unoptimized
        />
      );
    }
    if (variant === "winner") {
      return (
        <Image
          className="winner-card__avatar"
          src={src}
          alt={alt}
          width={72}
          height={72}
          unoptimized
        />
      );
    }
    return (
      <Image
        className="profile-update-page__avatar-preview"
        src={src}
        alt={alt}
        width={200}
        height={200}
        unoptimized
      />
    );
  }

  if (variant === "table") {
    return (
      <div
        className="player-table__avatar player-table__avatar--fallback user-avatar-fallback"
        aria-hidden
      >
        <CircleUser size={20} strokeWidth={1.75} />
      </div>
    );
  }

  if (variant === "header") {
    return (
      <div
        className="profile-header-block__avatar-placeholder user-avatar-fallback"
        aria-hidden
      >
        <CircleUser strokeWidth={1.5} />
      </div>
    );
  }

  if (variant === "clubManager") {
    return (
      <div
        className="club-page__manager-img user-avatar-fallback club-page__manager-avatar-fallback"
        aria-hidden
      >
        <CircleUser size={36} strokeWidth={1.5} />
      </div>
    );
  }

  if (variant === "winner") {
    return (
      <div
        className="winner-card__avatar winner-card__avatar--fallback user-avatar-fallback"
        aria-hidden
      >
        <CircleUser size={32} strokeWidth={1.5} />
      </div>
    );
  }

  return (
    <div
      className="profile-update-page__avatar-preview profile-update-page__avatar-preview--placeholder user-avatar-fallback"
      aria-hidden
    >
      <CircleUser strokeWidth={1.5} />
    </div>
  );
}
