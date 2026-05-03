"use client";

import Image from "next/image";
import { Heart, MapPin } from "lucide-react";
import type { AnnouncementItem } from "./AnnouncementListCard";
import { toApiAssetUrl } from "@/lib/apiAsset";

type AnimatedAnnouncementListProps = {
  announcements: AnnouncementItem[];
  viewMode: "cards" | "list";
  favoriteIds: number[];
  onToggleFavorite: (id: number) => void;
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
      {announcements.map((item) => (
        <div
          key={item.id}
          className={
            viewMode === "cards"
              ? "announcement-card"
              : "announcement-card-horizontal"
          }
        >
            {(() => {
              const imageSrc = toApiAssetUrl(item.imageUrl) || `https://picsum.photos/seed/announcement-${item.id}/320/220`;

              return (
            {/* Карточка для grid view */}
            {viewMode === "cards" && (
              <div className="announcement-card__content">
                <div className="announcement-card__image-container">
                  <div className="announcement-card__image-wrapper">
                    <Image
                      src={imageSrc}
                      alt={item.title}
                      fill
                      className="announcement-card__image"
                      sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                      unoptimized
                    />
                  </div>
                  <button
                    type="button"
                    className={`announcement-card__favorite ${
                      favoriteIds.includes(item.id) ? "is-favorite" : ""
                    }`}
                    onMouseDown={(e) => {
                    e.preventDefault();
                  }}
                  onClick={() => onToggleFavorite(item.id)}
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
              <a 
                className="announcement-card-horizontal__content" 
                href={`/announcement/${item.slug ?? item.id}`}
              >
                <div className="announcement-card-horizontal__image-container">
                  <Image
                    src={imageSrc}
                    alt={item.title}
                    fill
                    className="announcement-card-horizontal__image"
                    sizes="(max-width: 768px) 100vw, 120px"
                    unoptimized
                  />
                </div>
                <div className="announcement-card-horizontal__info">
                  <h3 className="announcement-card-horizontal__title">{item.title}</h3>
                  {item.description ? (
                    <p className="announcement-card-horizontal__description">{item.description}</p>
                  ) : null}
                  <div className="announcement-card-horizontal__meta">
                    <span className="announcement-card-horizontal__category">{item.categoryLabel}</span>
                    <span className="announcement-card-horizontal__location">
                      <MapPin size={12} />
                      {item.city}
                    </span>
                    <span className="announcement-card-horizontal__price">{item.priceLabel}</span>
                  </div>
                  <div className="announcement-card-horizontal__footer">
                    <span className="announcement-card-horizontal__footer-link">Подробнее →</span>
                  </div>
                </div>
                
                {/* 🏷 STATUS */}
                {item.condition && (
                  <span className="announcement-card-horizontal__status">
                    {item.condition === "used" ? "Б/У" : "Новое"}
                  </span>
                )}
                
                {/* ❤️ FAVORITE */}
                <button
                  type="button"
                  className={`announcement-card-horizontal__favorite ${
                    favoriteIds.includes(item.id) ? "is-favorite" : ""
                  }`}
                  onMouseDown={(e) => {
                    e.preventDefault();
                  }}
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    onToggleFavorite(item.id);
                  }}
                >
                  <Heart size={16} fill={favoriteIds.includes(item.id) ? "currentColor" : "none"} />
                </button>
              </a>
            )}
              );
            })()}
        </div>
      ))}
    </div>
  );
}
