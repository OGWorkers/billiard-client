import type { SubscriptionApplicationStatus, SubscriptionPageView } from "@/types/subscription";
import type { User } from "@/types/user";

export function hasOrganizerAccess(user: User | null | undefined): boolean {
  return Boolean(user?.subscription?.isActive);
}

export function normalizeApplicationStatus(
  value: string | null | undefined,
): SubscriptionApplicationStatus | null {
  if (!value) return null;
  const s = value.toLowerCase();
  const allowed: SubscriptionApplicationStatus[] = [
    "pending",
    "pending_review",
    "awaiting_payment",
    "payment_pending",
    "payment_rejected",
    "approved",
    "rejected",
    "cancelled",
  ];
  return allowed.includes(s as SubscriptionApplicationStatus)
    ? (s as SubscriptionApplicationStatus)
    : null;
}

export function resolveSubscriptionPageView(
  user: User | null,
  applicationStatus: SubscriptionApplicationStatus | null,
  localSubmitted = false,
): SubscriptionPageView {
  const sub = user?.subscription;
  const app = applicationStatus ?? (localSubmitted ? "pending_review" : null);

  if (sub?.isActive) return "active";

  if (sub?.status === "expired" || sub?.status === "cancelled") {
    if (app === "payment_pending") return "payment_pending";
    if (app === "payment_rejected") return "payment_rejected";
    return "renewal";
  }

  if (app === "awaiting_payment") return "awaiting_payment";
  if (app === "payment_pending") return "payment_pending";
  if (app === "payment_rejected") return "payment_rejected";
  if (app === "pending" || app === "pending_review") return "pending_review";
  if (localSubmitted) return "pending_review";

  if (app === "approved" && !sub?.isActive) return "awaiting_payment";

  return "application_form";
}

export function formatSubscriptionAmount(amount: number | null, currency: string): string {
  if (amount === null || !Number.isFinite(amount)) return "—";
  try {
    return new Intl.NumberFormat("ru-RU", {
      style: "currency",
      currency,
      maximumFractionDigits: 0,
    }).format(amount);
  } catch {
    return `${amount.toLocaleString("ru-RU")} ${currency}`;
  }
}
