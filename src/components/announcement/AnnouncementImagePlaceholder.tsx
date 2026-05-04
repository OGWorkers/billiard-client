import { ImageOff } from "lucide-react";
import "@/components/user/user-avatar.css";
import "./announcementImagePlaceholder.css";

type AnnouncementImagePlaceholderProps = {
  variant: "grid" | "horizontal" | "hero";
};

const ICON_SIZE: Record<AnnouncementImagePlaceholderProps["variant"], number> = {
  grid: 40,
  horizontal: 28,
  hero: 56,
};

export default function AnnouncementImagePlaceholder({ variant }: AnnouncementImagePlaceholderProps) {
  const size = ICON_SIZE[variant];
  return (
    <div
      className={`announcement-image-placeholder announcement-image-placeholder--${variant} user-avatar-fallback`}
      role="img"
      aria-label="Нет изображения"
    >
      <ImageOff className="announcement-image-placeholder__icon" size={size} strokeWidth={1.25} aria-hidden />
    </div>
  );
}
