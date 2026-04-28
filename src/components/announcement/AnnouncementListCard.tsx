"use client";

import Image from "next/image";
import Link from "next/link";
import { Clock3, Heart, MapPin, Tag } from "lucide-react";

export type AnnouncementItem = {
  id: number;
  title: string;
  description: string;
  categoryLabel: string;
  city: string;
  priceLabel: string;
  publishedAt: string;
  imageUrl?: string;
  condition?: "new" | "used";
};

type AnnouncementListCardProps = {
  item: AnnouncementItem;
  isFavorite?: boolean;
  onToggleFavorite?: (id: number) => void;
};

export default function AnnouncementListCard({
  item,
  isFavorite = false,
  onToggleFavorite,
}: AnnouncementListCardProps) {
  return (
    <article className="announcement-list-card">
      {/* 🏷 STATUS */}
      {item.condition && (
        <div className="announcement-list-card__condition">
          {item.condition === "used" ? "Б/У" : "Новое"}
        </div>
      )}
      <button
        type="button"
        className={`announcement-list-card__favorite ${isFavorite ? "is-active" : ""}`}
        aria-label={isFavorite ? "Убрать из избранного" : "Добавить в избранное"}
        aria-pressed={isFavorite}
        onMouseDown={(event) => {
          event.preventDefault();
        }}
        onClick={(event) => {
          event.preventDefault();
          event.stopPropagation();
          onToggleFavorite?.(item.id);
        }}
      >
        <Heart size={18} />
      </button>
      <Link href={`/announcement/${item.id}`} className="announcement-list-card__link">
        <div className="announcement-list-card__media">
          <Image
            className="announcement-list-card__image"
            src={item.imageUrl || `https://picsum.photos/seed/announcement-${item.id}/800/500`}
            alt={item.title}
            width={800}
            height={500}
            sizes="(max-width: 900px) 100vw, (max-width: 1200px) 50vw, 420px"
            unoptimized
          />
        </div>

        <div className="announcement-list-card__body">
          <h3 className="announcement-list-card__title">{item.title}</h3>
          <p className="announcement-list-card__text">{item.description}</p>

          <div className="announcement-list-card__meta">
            <div className="announcement-list-card__meta-line">
              <Tag size={15} />
              <span>{item.categoryLabel}</span>
            </div>
            <div className="announcement-list-card__meta-line">
              <MapPin size={15} />
              <span>{item.city}</span>
            </div>
            <div className="announcement-list-card__meta-line">
              <Clock3 size={15} />
              <span>{item.publishedAt}</span>
            </div>
          </div>

          <div className="announcement-list-card__footer">
            <span className="announcement-list-card__price">{item.priceLabel}</span>
            <span className="announcement-list-card__footer-link">Подробнее →</span>
          </div>
        </div>
      </Link>
    </article>
  );
}
