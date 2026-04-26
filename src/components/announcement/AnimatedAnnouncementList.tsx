"use client";

import { motion, AnimatePresence } from "motion/react";
import Image from "next/image";
import { Heart, MapPin } from "lucide-react";
import type { AnnouncementItem } from "./AnnouncementListCard";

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
  const springTransition = {
    type: "spring" as const,
    stiffness: 300,
    damping: 30,
  };

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={viewMode}
        className={
          viewMode === "cards"
            ? "announcement-page__list"
            : "announcement-page__list-view"
        }
        layout
        style={{
          display: viewMode === "cards" ? "grid" : "flex",
          gridTemplateColumns: viewMode === "cards" ? "repeat(auto-fill, minmax(280px, 1fr))" : undefined,
          flexDirection: viewMode === "list" ? "column" : undefined,
          gap: viewMode === "cards" ? "20px" : "16px",
        }}
        transition={springTransition}
      >
        {announcements.map((item, index) => (
          <motion.div
            key={item.id}
            layoutId={`announcement-${item.id}`}
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            transition={{
              ...springTransition,
              delay: index * 0.05,
            }}
            whileHover={{ scale: 1.02 }}
            className={
              viewMode === "cards"
                ? "announcement-card"
                : "announcement-card-horizontal"
            }
            style={{
              originX: 0.5,
              originY: 0.5,
            }}
          >
            {/* Карточка для grid view */}
            {viewMode === "cards" && (
              <div className="announcement-card__content">
                <div className="announcement-card__image-container">
                  <motion.div
                    className="announcement-card__image-wrapper"
                    whileHover={{ scale: 1.05 }}
                    transition={{ type: "spring", stiffness: 400, damping: 25 }}
                  >
                    <Image
                      src={item.imageUrl || `https://picsum.photos/seed/announcement-${item.id}/320/220`}
                      alt={item.title}
                      fill
                      className="announcement-card__image"
                      sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                    />
                  </motion.div>
                  <motion.button
                    type="button"
                    className={`announcement-card__favorite ${
                      favoriteIds.includes(item.id) ? "is-favorite" : ""
                    }`}
                    onClick={() => onToggleFavorite(item.id)}
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                  >
                    <Heart size={16} fill={favoriteIds.includes(item.id) ? "currentColor" : "none"} />
                  </motion.button>
                </div>
                <div className="announcement-card__info">
                  <h3 className="announcement-card__title">{item.title}</h3>
                  <p className="announcement-card__description">{item.description}</p>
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
              <div className="announcement-card-horizontal__content">
                <motion.div
                  className="announcement-card-horizontal__image-container"
                  whileHover={{ scale: 1.05 }}
                  transition={{ type: "spring", stiffness: 400, damping: 25 }}
                >
                  <Image
                    src={item.imageUrl || `https://picsum.photos/seed/announcement-${item.id}/320/220`}
                    alt={item.title}
                    fill
                    className="announcement-card-horizontal__image"
                    sizes="(max-width: 768px) 100vw, 200px"
                  />
                </motion.div>
                <div className="announcement-card-horizontal__info">
                  <h3 className="announcement-card-horizontal__title">{item.title}</h3>
                  <p className="announcement-card-horizontal__description">{item.description}</p>
                  <div className="announcement-card-horizontal__meta">
                    <span className="announcement-card-horizontal__price">{item.priceLabel}</span>
                    <span className="announcement-card-horizontal__location">
                      <MapPin size={12} />
                      {item.city}
                    </span>
                    <span className="announcement-card-horizontal__category">{item.categoryLabel}</span>
                  </div>
                </div>
                <motion.button
                  type="button"
                  className={`announcement-card-horizontal__favorite ${
                    favoriteIds.includes(item.id) ? "is-favorite" : ""
                  }`}
                  onClick={() => onToggleFavorite(item.id)}
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                >
                  <Heart size={16} fill={favoriteIds.includes(item.id) ? "currentColor" : "none"} />
                </motion.button>
              </div>
            )}
          </motion.div>
        ))}
      </motion.div>
    </AnimatePresence>
  );
}
