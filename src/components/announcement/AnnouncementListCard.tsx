"use client";

import Image from "next/image";
import Link from "next/link";
import { Clock3, Heart, MapPin, Tag } from "lucide-react";
import { toApiAssetUrl } from "@/lib/apiAsset";
import AnnouncementImagePlaceholder from "@/components/announcement/AnnouncementImagePlaceholder";

export type AnnouncementItem = {
  id: number;
  slug?: string;
  title: string;
  description: string;
  city: string;
  categoryLabel?: string; 
  priceLabel?: string;    
  publishedAt?: string;   
  imageUrl?: string;
  condition?: "new" | "used";
  category?: "equipment" | "coach" | "master";
  subcategory?: string;
  price_type?: "fixed" | "negotiable" | "hourly";
  price?: number;
  created_at?: string;
  phone?: string;
  /** Опыт / стаж (услуги) или доп. поля карточки при необходимости */
  experience?: string;
  qualification?: string;
  studentSkillLevel?: string;
  // Ball specific fields
  diameter?: string;
  material?: string;
  numbering?: boolean;
  // Table specific fields
  manufacturer?: string;
  size?: string;
  slab_thickness?: string;
  // Cue specific fields
  cueCut?: string;
  composition?: string;
  // Additional fields
  furnitureKind?: string;
  accessoryType?: string;
};

type AnnouncementListCardProps = {
  item: AnnouncementItem;
  isFavorite?: boolean;
  onToggleFavorite?: (id: number) => void;
};

function translateCategory(category: string): string {
  const translations: Record<string, string> = {
    "equipment": "Оборудование",
    "coach": "Тренеры",
    "master": "Мастера",
    "cues": "Кии",
    "cue": "Кии",
    "balls": "Шары",
    "ball": "Шары",
      // "chalk": "Мел",
      // "cases": "Кейсы",
      // "gloves": "Перчатки",
    "table": "Столы",
    "tables": "Столы",
    "furniture": "Мебель",
    "accessory": "Аксессуары",
    "training": "Тренировки",
    "repair": "Ремонт"
  };
  return translations[category.toLowerCase()] || category;
}

export default function AnnouncementListCard({
  item,
  isFavorite = false,
  onToggleFavorite,
}: AnnouncementListCardProps) {
  const imageSrc = toApiAssetUrl(item.imageUrl);
  
  // 1. Логика отображения КАТЕГОРИИ
  // Если нет готового Label, склеиваем категорию и подкатегорию
  const displayCategory = item.categoryLabel || (
    item.category 
      ? `${translateCategory(item.category)}${item.subcategory ? ` / ${translateCategory(item.subcategory)}` : ''}`
      : "Без категории"
  );

  // 2. Логика отображения ЦЕНЫ
  const displayPrice = item.priceLabel || (
    item.price_type === "negotiable" || !item.price
      ? "Договорная"
      : item.price_type === "hourly"
        ? `${item.price.toLocaleString()} KZT / ч`
        : `${item.price.toLocaleString()} KZT`
  );

  // 3. Логика отображения ДАТЫ
  const displayDate = item.publishedAt || (
    item.created_at 
      ? new Date(item.created_at).toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' })
      : "Недавно"
  );

  return (
    <article className="announcement-list-card">
      {/* 🏷 STATUS - Не показываем для тренеров и мастеров */}
      {item.condition && item.category !== "coach" && item.category !== "master" && (
        <div className={`announcement-list-card__condition ${item.condition}`}>
          {item.condition === "used" ? "Б/У" : "Новое"}
        </div>
      )}

      <button
        type="button"
        className={`announcement-list-card__favorite ${isFavorite ? "is-active" : ""}`}
        aria-label={isFavorite ? "Убрать из избранного" : "Добавить в избранное"}
        onClick={(event) => {
          event.preventDefault();
          event.stopPropagation();
          onToggleFavorite?.(item.id);
        }}
      >
        <Heart size={18} fill={isFavorite ? "currentColor" : "none"} />
      </button>

      <Link href={`/announcement/${item.slug ?? item.id}`} className="announcement-list-card__link">
        <div className="announcement-list-card__media">
          {imageSrc ? (
            <Image
              className="announcement-list-card__image"
              src={imageSrc}
              alt={item.title}
              width={800}
              height={500}
              unoptimized
            />
          ) : (
            <AnnouncementImagePlaceholder variant="grid" />
          )}
        </div>

        <div className="announcement-list-card__body">
          <h3 className="announcement-list-card__title">{item.title}</h3>
          <p className="announcement-list-card__text">{item.description}</p>

          <div className="announcement-list-card__meta">
            <div className="announcement-list-card__meta-line">
              <Tag size={15} />
              <span>{displayCategory}</span>
            </div>
            <div className="announcement-list-card__meta-line">
              <MapPin size={15} />
              <span>{item.city}</span>
            </div>
            <div className="announcement-list-card__meta-line">
              <Clock3 size={15} />
              <span>{displayDate}</span>
            </div>
          </div>

          <div className="announcement-list-card__footer">
            <span className="announcement-list-card__price">{displayPrice}</span>
            <span className="announcement-list-card__footer-link">Подробнее →</span>
          </div>
        </div>
      </Link>
    </article>
  );
}