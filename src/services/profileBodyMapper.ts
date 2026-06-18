import type { AnnouncementItem } from "@/components/announcement/AnnouncementListCard";
import type { TableColumn } from "@/components/list/DataTable";
import type { Announcement, AnnouncementListItem as AnnouncementListItemDto } from "@/types/announcement";
import type { TournamentApplication } from "@/types/tournament";
import type { User } from "@/types/user";
import { formatRatingPoints } from "@/utils/formatRating";

export type RatingRow = {
  system: string;
  points: number | string;
  matches: string;
  wins: string;
  winRate: string;
};

export type ProfileAnnouncementItem = AnnouncementItem & {
  isActive: boolean;
  ownerId: number | null;
};

export type AnnouncementTab = "active" | "inactive";
export type LegalStatusDecision = "approved" | "rejected" | "pending";

export type ProfileNotificationItem = {
  id: number;
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
};

export type ApplicationProfileFeedItem =
  | { kind: "legal"; createdAt: string; notification: ProfileNotificationItem }
  | { kind: "tournament_notification"; createdAt: string; notification: ProfileNotificationItem }
  | { kind: "application"; createdAt: string; application: TournamentApplication };

export function sortByCreatedAtDesc<T extends { createdAt: string }>(items: T[]): T[] {
  return [...items].sort(
    (left, right) => new Date(right.createdAt || 0).getTime() - new Date(left.createdAt || 0).getTime(),
  );
}

export function buildApplicationProfileFeed(
  legalNotifications: ProfileNotificationItem[],
  tournamentNotifications: ProfileNotificationItem[],
  applications: TournamentApplication[],
): ApplicationProfileFeedItem[] {
  const items: ApplicationProfileFeedItem[] = [
    ...legalNotifications.map((notification) => ({
      kind: "legal" as const,
      createdAt: notification.createdAt,
      notification,
    })),
    ...tournamentNotifications.map((notification) => ({
      kind: "tournament_notification" as const,
      createdAt: notification.createdAt,
      notification,
    })),
    ...applications.map((application) => ({
      kind: "application" as const,
      createdAt: application.createdAt,
      application,
    })),
  ];

  return items.sort(
    (left, right) => new Date(right.createdAt || 0).getTime() - new Date(left.createdAt || 0).getTime(),
  );
}

const EQUIPMENT_SUBCATEGORIES = new Set([
  "balls",
  "tables",
  "cues",
  "chalk",
  "cases",
  "gloves",
  "accessories",
  "furniture",
]);

function resolveCategoryStr(raw: AnnouncementListItemDto["category"]): string {
  if (!raw) return "";
  if (typeof raw === "string") return raw as string;
  if (typeof raw === "object" && "category" in (raw as object)) {
    return (raw as { category: string }).category;
  }
  return "";
}

function resolveProfileCategory(dto: AnnouncementListItemDto): "equipment" | "coach" | "master" {
  const catStr = resolveCategoryStr(dto.category);
  if (catStr === "equipment" || EQUIPMENT_SUBCATEGORIES.has(String(dto.subcategory ?? ""))) {
    return "equipment";
  }
  if (catStr === "coach" || dto.subcategory === "coach") return "coach";
  if (catStr === "master" || dto.subcategory === "master") return "master";
  return "master";
}

export function normalizeFavoriteFromListItem(dto: AnnouncementListItemDto): ProfileAnnouncementItem {
  const status: "active" | "inactive" = dto.status === "active" ? "active" : "inactive";
  return normalizeFromDto(dto, status);
}

export function normalizeFromDto(
  dto: AnnouncementListItemDto,
  status: "active" | "inactive",
): ProfileAnnouncementItem {
  const createdAt = new Date(dto.createdAt);
  const resolvedCategory = resolveProfileCategory(dto);
  const categoryLabel =
    resolvedCategory === "equipment"
      ? `Оборудование / ${dto.subcategory}`
      : dto.subcategory === "coach"
        ? "Услуги / Тренер"
        : "Услуги / Мастер";
  const priceLabel =
    dto.priceType === "negotiable" || !dto.price
      ? "Договорная"
      : dto.priceType === "hourly"
        ? `${dto.price.toLocaleString()} ${dto.currency} / ч`
        : `${dto.price.toLocaleString()} ${dto.currency}`;
  return {
    id: dto.id,
    slug: dto.slug,
    title: dto.title,
    description: dto.description,
    city: dto.city,
    categoryLabel,
    priceLabel,
    publishedAt: Number.isNaN(createdAt.getTime())
      ? "Только что"
      : createdAt.toLocaleDateString("ru-RU", { day: "numeric", month: "short" }),
    imageUrl: dto.previewImage ?? undefined,
    condition: dto.condition,
    category: resolvedCategory,
    subcategory: dto.subcategory,
    price_type: dto.priceType,
    price: dto.price,
    created_at: Number.isNaN(createdAt.getTime()) ? undefined : createdAt.toISOString(),
    isActive: status === "active",
    ownerId: null,
  };
}

export function normalizeFromDetail(dto: Announcement): ProfileAnnouncementItem {
  const createdAt = new Date(dto.createdAt);
  const categoryRaw = resolveCategoryStr(dto.category as AnnouncementListItemDto["category"]);
  const normalizedCategory: "equipment" | "coach" | "master" =
    categoryRaw === "equipment" || EQUIPMENT_SUBCATEGORIES.has(String(dto.subcategory ?? ""))
      ? "equipment"
      : categoryRaw === "coach" || dto.subcategory === "coach"
        ? "coach"
        : "master";
  const categoryLabel =
    normalizedCategory === "equipment"
      ? `Оборудование / ${dto.subcategory}`
      : dto.subcategory === "coach"
        ? "Услуги / Тренер"
        : "Услуги / Мастер";
  const priceLabel =
    dto.priceType === "negotiable" || !dto.price
      ? "Договорная"
      : dto.priceType === "hourly"
        ? `${dto.price.toLocaleString()} ${dto.currency} / ч`
        : `${dto.price.toLocaleString()} ${dto.currency}`;

  return {
    id: dto.id,
    slug: dto.slug,
    title: dto.title,
    description: dto.description,
    city: dto.city,
    categoryLabel,
    priceLabel,
    publishedAt: Number.isNaN(createdAt.getTime())
      ? "Только что"
      : createdAt.toLocaleDateString("ru-RU", { day: "numeric", month: "short" }),
    imageUrl: dto.images[0] ?? undefined,
    condition: dto.condition,
    category: normalizedCategory,
    subcategory: dto.subcategory,
    price_type: dto.priceType,
    price: dto.price,
    created_at: Number.isNaN(createdAt.getTime()) ? undefined : createdAt.toISOString(),
    isActive: dto.status === "active",
    ownerId: dto.seller?.id ?? null,
  };
}

export function formatFullName(u: User): string {
  return [u.lastName, u.firstName, u.middleName].filter(Boolean).join(" ");
}

export function normalizeNotification(raw: Record<string, unknown>): ProfileNotificationItem {
  const idRaw = Number(raw.id ?? raw.ID ?? 0);
  return {
    id: Number.isFinite(idRaw) ? idRaw : 0,
    title: String(raw.title ?? raw.Title ?? ""),
    message: String(raw.message ?? raw.Message ?? ""),
    isRead: Boolean(raw.isRead ?? raw.IsRead ?? false),
    createdAt: String(raw.createdAt ?? raw.CreatedAt ?? ""),
  };
}

export function resolveLegalDecision(notification: ProfileNotificationItem): LegalStatusDecision {
  const title = notification.title.toLowerCase();
  if (title.includes("отклон") || title.includes("не подтвержден")) return "rejected";
  if (title.includes("одобр") || title.includes("активирован")) return "approved";
  return "pending";
}

export function resolveTournamentApplicationDecision(
  notification: ProfileNotificationItem,
): LegalStatusDecision {
  return resolveLegalDecision(notification);
}

export function getLegalStatusPresentation(decision: LegalStatusDecision): {
  chipClass: string;
  label: string;
} {
  if (decision === "approved") {
    return { chipClass: "application-card__status-chip--approved", label: "Одобрено" };
  }
  if (decision === "rejected") {
    return { chipClass: "application-card__status-chip--rejected", label: "Отказано" };
  }
  return { chipClass: "application-card__status-chip--pending", label: "Ожидание" };
}

export const getRatingRowKey = (row: RatingRow) => row.system;

export const ratingColumns: Array<TableColumn<RatingRow>> = [
  { key: "system", header: "Система", render: (row) => row.system },
  {
    key: "points",
    header: "Рейтинг",
    render: (row) =>
      formatRatingPoints(typeof row.points === "number" ? row.points : Number(row.points)),
    className: "player-profile__rating-col--number",
  },
  {
    key: "matches",
    header: "Матчи",
    render: (row) => row.matches,
    className: "player-profile__rating-col--number",
  },
  {
    key: "wins",
    header: "Победы",
    render: (row) => row.wins,
    className: "player-profile__rating-col--number",
  },
  {
    key: "winRate",
    header: "Винрейт",
    render: (row) => row.winRate,
    className: "player-profile__rating-col--accent",
  },
];

export function buildRatingRows(player: User): RatingRow[] {
  return (player.ratings ?? []).map((r) => ({
    system: r.category,
    points: r.rating,
    matches: String(r.matchesPlayed),
    wins: String(r.wins),
    winRate: `${r.winsProcent}%`,
  }));
}
