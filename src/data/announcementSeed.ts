import type { AnnouncementItem } from "@/components/announcement/AnnouncementListCard";

/** Демо-объявления, совпадают с лентой `/announcement` до ответа API. */
export const ANNOUNCEMENT_LIST_SEED: AnnouncementItem[] = [
  {
    id: 1,
    title: "Кий ручной работы, венский запил",
    description:
      "Продам кий в отличном состоянии. Подходит для русской пирамиды, аккуратное хранение.",
    categoryLabel: "Оборудование / Кий",
    city: "Алматы",
    priceLabel: "320 000 KZT",
    publishedAt: "Сегодня, 12:40",
    imageUrl: "https://picsum.photos/seed/announcement-1/800/500",
    condition: "used",
  },
  {
    id: 2,
    title: "Тренер по бильярду для новичков",
    description:
      "Индивидуальные занятия для начинающих, постановка стойки и базовой техники.",
    categoryLabel: "Услуги / Тренер",
    city: "Астана",
    priceLabel: "10 000 KZT / час",
    publishedAt: "Вчера, 18:15",
    imageUrl: "https://picsum.photos/seed/announcement-2/800/500",
    condition: "new",
  },
  {
    id: 3,
    title: "Перетяжка столов и ремонт луз",
    description:
      "Выезд мастера по городу, качественные материалы, гарантия на выполненные работы.",
    categoryLabel: "Услуги / Мастер",
    city: "Шымкент",
    priceLabel: "Договорная",
    publishedAt: "22 апреля, 09:10",
    imageUrl: "https://picsum.photos/seed/announcement-3/800/500",
    condition: "used",
  },
];
