import type {
  SubscriptionApplicationStatus,
  SubscriptionDetails,
  SubscriptionPageView,
} from "@/types/subscription";
import type { Subscription, User } from "@/types/user";

export function resolveSubscriptionState(
  details: SubscriptionDetails | null | undefined,
  user: User | null,
): Pick<Subscription, "status" | "isActive"> | null {
  if (details?.status) {
    return { status: details.status, isActive: details.isActive };
  }
  const sub = user?.subscription;
  if (!sub) return null;
  return { status: sub.status, isActive: sub.isActive };
}

export function mergeSubscriptionForDisplay(
  details: SubscriptionDetails | null | undefined,
  user: User | null,
): Subscription | null | undefined {
  const fromUser = user?.subscription;
  if (!details?.status) return fromUser;
  return {
    status: details.status,
    isActive: details.isActive,
    trialEndsAt: details.trialEndsAt ?? fromUser?.trialEndsAt,
    expiresAt: details.expiresAt ?? fromUser?.expiresAt,
    daysLeft: details.daysLeft ?? fromUser?.daysLeft,
    organizationName: fromUser?.organizationName,
    organizationType: fromUser?.organizationType,
    organizationCode: fromUser?.organizationCode,
  };
}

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
  details: SubscriptionDetails | null = null,
  requestedPlan: "trial" | "paid" | null = null,
): SubscriptionPageView {
  const sub = resolveSubscriptionState(details, user);
  const app = applicationStatus ?? (localSubmitted ? "pending_review" : null);

  if (app === "payment_pending") return "payment_pending";
  if (app === "payment_rejected") return "payment_rejected";

  if (sub?.isActive) {
    if (
      sub.status === "trialing" &&
      requestedPlan === "paid" &&
      (details?.canPay ?? true)
    ) {
      return "upgrade";
    }
    return "active";
  }

  if (sub?.status === "expired" || sub?.status === "cancelled") {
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
