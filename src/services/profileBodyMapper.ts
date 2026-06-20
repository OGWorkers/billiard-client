import type { AnnouncementItem } from "@/components/announcement/AnnouncementListCard";
import type { TableColumn } from "@/components/list/DataTable";
import type { Announcement, AnnouncementListItem as AnnouncementListItemDto } from "@/types/announcement";
import type { TournamentApplication } from "@/types/tournament";
import type { ClubApplication } from "@/types/club";
import type { JuridicalApplication } from "@/types/subscription";
import type { ManagerInvitation } from "@/types/managerInvitation";
import type { Subscription, User } from "@/types/user";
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
  | { kind: "legal_application"; createdAt: string; application: JuridicalApplication }
  | { kind: "club_notification"; createdAt: string; notification: ProfileNotificationItem }
  | { kind: "club_application"; createdAt: string; application: ClubApplication }
  | { kind: "application"; createdAt: string; application: TournamentApplication }
  | {
      kind: "manager_invitation";
      createdAt: string;
      direction: "incoming" | "outgoing";
      invitation: ManagerInvitation;
    };

function managerInvitationSortTime(invitation: ManagerInvitation): number {
  if (invitation.status === "pending") {
    return parseFeedSortTime(invitation.createdAt);
  }
  return Math.max(
    parseFeedSortTime(invitation.updatedAt),
    parseFeedSortTime(invitation.createdAt),
  );
}

export function parseFeedSortTime(iso: string | undefined): number {
  if (!iso?.trim()) return 0;
  const t = Date.parse(iso);
  return Number.isFinite(t) ? t : 0;
}

function feedItemSortTime(item: ApplicationProfileFeedItem): number {
  switch (item.kind) {
    case "application":
      return Math.max(
        parseFeedSortTime(item.application.updatedAt),
        parseFeedSortTime(item.application.createdAt),
      );
    case "club_application":
    case "legal_application":
      return Math.max(
        parseFeedSortTime(item.application.updatedAt),
        parseFeedSortTime(item.application.createdAt),
      );
    case "manager_invitation":
      return managerInvitationSortTime(item.invitation);
    default:
      return parseFeedSortTime(item.createdAt);
  }
}

export function sortByCreatedAtDesc<T extends { createdAt: string }>(items: T[]): T[] {
  return [...items].sort(
    (left, right) => parseFeedSortTime(right.createdAt) - parseFeedSortTime(left.createdAt),
  );
}

export function sortApplicationProfileFeed(items: ApplicationProfileFeedItem[]): ApplicationProfileFeedItem[] {
  return [...items].sort((left, right) => feedItemSortTime(right) - feedItemSortTime(left));
}

function mapManagerInvitations(
  invitations: ManagerInvitation[],
  direction: "incoming" | "outgoing",
): ApplicationProfileFeedItem[] {
  return invitations.map((invitation) => ({
    kind: "manager_invitation" as const,
    direction,
    createdAt:
      invitation.status === "pending"
        ? invitation.createdAt
        : invitation.updatedAt || invitation.createdAt,
    invitation,
  }));
}

export function isJuridicalApplicationPendingInFeed(status: string): boolean {
  const s = status.toLowerCase();
  return (
    s === "pending" ||
    s === "pending_review" ||
    s === "awaiting_payment" ||
    s === "payment_pending" ||
    s === "payment_rejected"
  );
}

export function buildApplicationProfileFeed(
  legalNotifications: ProfileNotificationItem[],
  clubNotifications: ProfileNotificationItem[],
  clubApplication: ClubApplication | null,
  juridicalApplication: JuridicalApplication | null,
  applications: TournamentApplication[],
  incomingInvitations: ManagerInvitation[] = [],
  outgoingInvitations: ManagerInvitation[] = [],
): ApplicationProfileFeedItem[] {
  const items: ApplicationProfileFeedItem[] = [
    ...legalNotifications.map((notification) => ({
      kind: "legal" as const,
      createdAt: notification.createdAt,
      notification,
    })),
    ...(juridicalApplication && isJuridicalApplicationPendingInFeed(juridicalApplication.status)
      ? [
          {
            kind: "legal_application" as const,
            createdAt: juridicalApplication.updatedAt || juridicalApplication.createdAt,
            application: juridicalApplication,
          },
        ]
      : []),
    ...clubNotifications.map((notification) => ({
      kind: "club_notification" as const,
      createdAt: notification.createdAt,
      notification,
    })),
    ...(clubApplication?.status === "pending_review"
      ? [
          {
            kind: "club_application" as const,
            createdAt: clubApplication.updatedAt || clubApplication.createdAt,
            application: clubApplication,
          },
        ]
      : []),
    ...applications.map((application) => ({
      kind: "application" as const,
      createdAt: application.updatedAt || application.createdAt,
      application,
    })),
    ...mapManagerInvitations(incomingInvitations, "incoming"),
    ...mapManagerInvitations(outgoingInvitations, "outgoing"),
  ];

  return sortApplicationProfileFeed(items);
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

export function resolveClubApplicationDecision(
  notification: ProfileNotificationItem,
): LegalStatusDecision {
  const title = notification.title.toLowerCase();
  if (title.includes("отклон")) return "rejected";
  if (title.includes("одобр")) return "approved";
  return "pending";
}

export function resolveLegalDecision(notification: ProfileNotificationItem): LegalStatusDecision {
  const title = notification.title.toLowerCase();
  if (title.includes("отклон") || title.includes("не подтвержден")) return "rejected";
  if (title.includes("одобр") || title.includes("активирован")) return "approved";
  return "pending";
}

const SUBSCRIPTION_PAYMENT_PATH = "/profile/subscription?plan=paid";

export function getSubscriptionPaymentAction(
  notification: ProfileNotificationItem,
  hasActiveSubscription: boolean,
  subscriptionStatus?: Subscription["status"] | null,
): { href: string; label: string } | null {
  const isTrialing = subscriptionStatus === "trialing";
  if (hasActiveSubscription && !isTrialing) return null;

  const title = notification.title.toLowerCase();
  const message = notification.message.toLowerCase();
  const combined = `${title} ${message}`;

  if (title.includes("оплата не подтвержден") || title.includes("не подтверждена")) {
    return { href: SUBSCRIPTION_PAYMENT_PATH, label: "Повторить оплату по QR-коду" };
  }

  if (
    (title.includes("данные одобрен") || combined.includes("оплат")) &&
    combined.includes("qr")
  ) {
    return { href: SUBSCRIPTION_PAYMENT_PATH, label: "Оплатить по QR-коду" };
  }

  return null;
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
