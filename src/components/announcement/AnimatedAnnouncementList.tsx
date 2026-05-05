"use client";

import Image from "next/image";
import { Heart, MapPin, Tag } from "lucide-react";
import type { AnnouncementItem } from "./AnnouncementListCard";
import { toApiAssetUrl } from "@/lib/apiAsset";
import AnnouncementImagePlaceholder from "@/components/announcement/AnnouncementImagePlaceholder";

type AnimatedAnnouncementListProps = {
  announcements: AnnouncementItem[];
  viewMode: "cards" | "list";
  favoriteIds: number[];
  onToggleFavorite: (id: number, slug?: string) => void;
};

export default function AnimatedAnnouncementList({
  announcements,
  viewMode,
  favoriteIds,
  onToggleFavorite,
}: AnimatedAnnouncementListProps) {

  return (
    <div
      className={
        viewMode === "cards"
          ? "announcement-page__list"
          : "announcement-page__list-view"
      }
      style={{
        display: viewMode === "cards" ? "grid" : "flex",
        gridTemplateColumns: viewMode === "cards" ? "repeat(auto-fill, minmax(280px, 1fr))" : undefined,
        flexDirection: viewMode === "list" ? "column" : undefined,
        gap: viewMode === "cards" ? "20px" : "16px",
      }}
    >
      {announcements.map((item) => {
        const imageSrc = toApiAssetUrl(item.imageUrl);

        return (
          <div
            key={item.id}
            className={
              viewMode === "cards"
                ? "announcement-card"
                : "announcement-card-horizontal"
            }
          >
            {/* Карточка для grid view */}
            {viewMode === "cards" && (
              <div className="announcement-card__content">
                <div className="announcement-card__image-container">
                  <div className="announcement-card__image-wrapper">
                    {imageSrc ? (
                      <Image
                        src={imageSrc}
                        alt={item.title}
                        fill
                        className="announcement-card__image"
                        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                        unoptimized
                      />
                    ) : (
                      <AnnouncementImagePlaceholder variant="grid" />
                    )}
                  </div>
                  <button
                    type="button"
                    className={`announcement-card__favorite ${
                      favoriteIds.includes(item.id) ? "is-favorite" : ""
                    }`}
                    onMouseDown={(e) => {
                      e.preventDefault();
                    }}
                    onClick={() => onToggleFavorite(item.id, item.slug)}
                  >
                    <Heart size={16} fill={favoriteIds.includes(item.id) ? "currentColor" : "none"} />
                  </button>
                </div>
                <div className="announcement-card__info">
                  <h3 className="announcement-card__title">{item.title}</h3>
                  {item.description ? (
                    <p className="announcement-card__description">{item.description}</p>
                  ) : null}
                  <div className="announcement-card__meta">
                    <span className="announcement-card__price">{item.priceLabel}</span>
                    <span className="announcement-card__location">
                      <MapPin size={12} />
                      {item.city}
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* Горизонтальная карточка для list view */}
            {viewMode === "list" && (
              <>
                <button
                  type="button"
                  className={`announcement-card-horizontal__favorite ${
                    favoriteIds.includes(item.id) ? "is-favorite" : ""
                  }`}
                  aria-label={
                    favoriteIds.includes(item.id) ? "Убрать из избранного" : "Добавить в избранное"
                  }
                  onMouseDown={(e) => {
                    e.preventDefault();
                  }}
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                      onToggleFavorite(item.id, item.slug);
                  }}
                >
                  <Heart size={16} fill={favoriteIds.includes(item.id) ? "currentColor" : "none"} />
                </button>
                <a
                  className="announcement-card-horizontal__content"
                  href={`/announcement/${item.slug ?? item.id}`}
                >
                  <div className="announcement-card-horizontal__image-container">
                    {imageSrc ? (
                      <Image
                        src={imageSrc}
                        alt={item.title}
                        fill
                        className="announcement-card-horizontal__image"
                        sizes="(max-width: 768px) 100vw, 120px"
                        unoptimized
                      />
                    ) : (
                      <AnnouncementImagePlaceholder variant="horizontal" />
                    )}
                  </div>
                  <div className="announcement-card-horizontal__info">
                    <h3 className="announcement-card-horizontal__title">{item.title}</h3>
                    {item.description ? (
                      <div className="announcement-card-horizontal__description-slot">
                        <p className="announcement-card-horizontal__description">{item.description}</p>
                      </div>
                    ) : null}
                    <div className="announcement-card-horizontal__tail">
                      <div className="announcement-card-horizontal__bottom-row">
                        <div className="announcement-card-horizontal__meta">
                          <span className="announcement-card-horizontal__category">
                            <Tag size={12} className="announcement-card-horizontal__category-icon" aria-hidden />
                            {item.categoryLabel}
                          </span>
                          <span className="announcement-card-horizontal__location">
                            <MapPin size={12} />
                            {item.city}
                          </span>
                          <span className="announcement-card-horizontal__price">{item.priceLabel}</span>
                        </div>
                        <span className="announcement-card-horizontal__footer-link">Подробнее →</span>
                      </div>
                    </div>
                  </div>

                  {item.condition ? (
                    <span className="announcement-card-horizontal__status">
                      {item.condition === "used" ? "Б/У" : "Новое"}
                    </span>
                  ) : null}
                </a>
              </>
            )}
          </div>
        );
      })}
    </div>
  );
}
