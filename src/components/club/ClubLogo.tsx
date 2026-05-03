"use client";

import Image from "next/image";
import AppImage from "@/components/media/AppImage";
import { Building2 } from "lucide-react";
import { toApiAssetUrl } from "@/lib/apiAsset";
import "./club-logo.css";

export type ClubLogoVariant = "list" | "cover" | "chip" | "form";

type Props = {
  photoUrl?: string | null;
  alt: string;
  variant: ClubLogoVariant;
  sizes?: string;
  priority?: boolean;
};

export function ClubLogo({ photoUrl, alt, variant, sizes, priority }: Props) {
  const src = toApiAssetUrl(photoUrl);

  if (src) {
    if (variant === "list") {
      return (
        <AppImage
          className="club-list-card__image"
          src={src}
          alt={alt}
          width={640}
          height={360}
          sizes={
            sizes ?? "(max-width: 900px) 100vw, (max-width: 1200px) 50vw, 420px"
          }
        />
      );
    }
    if (variant === "cover") {
      return (
        <Image
          className="club-profile__cover-image"
          src={src}
          alt={alt}
          fill
          sizes="100vw"
          priority={priority}
          unoptimized
        />
      );
    }
    if (variant === "chip") {
      return (
        <Image
          className="player-profile__club-card-avatar"
          src={src}
          alt={alt}
          width={64}
          height={64}
          unoptimized
        />
      );
    }
    return (
      <Image
        src={src}
        alt={alt}
        className="club-form-fresh__photo-img"
        width={400}
        height={300}
        unoptimized
        style={{ objectFit: "cover" }}
      />
    );
  }

  if (variant === "list") {
    return (
      <div
        className="club-list-card__image club-logo-fallback club-logo-fallback--list user-avatar-fallback"
        aria-hidden
      >
        <Building2 strokeWidth={1.25} />
      </div>
    );
  }

  if (variant === "cover") {
    return (
      <div
        className="club-logo-fallback club-logo-fallback--cover user-avatar-fallback club-profile__cover-placeholder"
        aria-hidden
      >
        <Building2 strokeWidth={1.15} />
      </div>
    );
  }

  if (variant === "chip") {
    return (
      <div className="club-logo-fallback club-logo-fallback--chip user-avatar-fallback" aria-hidden>
        <Building2 strokeWidth={1.75} />
      </div>
    );
  }

  return (
    <div
      className="club-logo-fallback club-logo-fallback--form user-avatar-fallback"
      aria-hidden
    >
      <Building2 size={32} strokeWidth={1.5} />
      <span className="club-logo-fallback__label">Фото клуба</span>
    </div>
  );
}
