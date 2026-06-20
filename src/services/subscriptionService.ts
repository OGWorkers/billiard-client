import { api } from "@/lib/api";
import axios from "axios";
import type {
  SubscriptionDetails,
  SubscriptionPaymentInfo,
  UpdateSubscriptionPaymentSettingsRequest,
} from "@/types/subscription";
import { DEFAULT_SUBSCRIPTION_PAYMENT_INFO } from "@/types/subscription";
import { normalizeApplicationStatus } from "@/utils/organizerAccess";
import type { Subscription, User } from "@/types/user";

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object";
}

function pickNum(obj: Record<string, unknown>, keys: string[]): number | null {
  for (const key of keys) {
    const raw = obj[key];
    const n = typeof raw === "number" ? raw : Number(raw);
    if (Number.isFinite(n)) return n;
  }
  return null;
}

function pickStr(obj: Record<string, unknown>, keys: string[]): string | null {
  for (const key of keys) {
    const raw = obj[key];
    if (typeof raw === "string" && raw.trim()) return raw.trim();
  }
  return null;
}

function pickBool(obj: Record<string, unknown>, keys: string[]): boolean | null {
  for (const key of keys) {
    const raw = obj[key];
    if (typeof raw === "boolean") return raw;
  }
  return null;
}

function normalizeSubscriptionStatus(value: unknown): Subscription["status"] | null {
  if (typeof value !== "string") return null;
  const s = value.toLowerCase();
  if (s === "trialing" || s === "active" || s === "expired" || s === "cancelled") {
    return s;
  }
  return null;
}

function detailsFromUser(user: User | null): SubscriptionDetails {
  const sub = user?.subscription;
  return {
    status: sub?.status ?? null,
    isActive: sub?.isActive ?? false,
    applicationStatus: null,
    applicationPlan: null,
    trialEndsAt: sub?.trialEndsAt ?? sub?.expiresAt ?? null,
    expiresAt: sub?.expiresAt ?? null,
    daysLeft: sub?.daysLeft ?? null,
    canMarkPaid: false,
    canPay: sub?.status === "expired" || sub?.status === "cancelled",
    paymentFlow:
      sub?.status === "expired" || sub?.status === "cancelled" ? "renewal" : null,
  };
}

function normalizeDetails(raw: unknown, user: User | null): SubscriptionDetails {
  const fallback = detailsFromUser(user);
  if (!isRecord(raw)) return fallback;

  const source = isRecord(raw.data) ? raw.data : raw;
  const status = normalizeSubscriptionStatus(
    source.status ?? source.Status ?? fallback.status,
  );
  const applicationStatus = normalizeApplicationStatus(
    pickStr(source, ["applicationStatus", "ApplicationStatus", "application_status"]) ??
      undefined,
  );
  const isActive =
    pickBool(source, ["isActive", "IsActive", "is_active"]) ?? fallback.isActive;

  const planRaw = pickStr(source, ["applicationPlan", "ApplicationPlan", "application_plan"]);
  const applicationPlan = planRaw === "trial" || planRaw === "paid" ? planRaw : null;

  const subExpired = status === "expired" || status === "cancelled";
  const paymentFlowRaw = pickStr(source, ["paymentFlow", "PaymentFlow", "payment_flow"]);
  const paymentFlow =
    paymentFlowRaw === "initial" ||
    paymentFlowRaw === "renewal" ||
    paymentFlowRaw === "upgrade"
      ? paymentFlowRaw
      : subExpired
        ? "renewal"
        : null;

  const isTrialing = status === "trialing";
  const canPay =
    pickBool(source, ["canPay", "CanPay", "can_pay"]) ??
    (applicationStatus === "awaiting_payment" ||
      applicationStatus === "payment_rejected" ||
      subExpired ||
      isTrialing);
  const canMarkPaid =
    pickBool(source, ["canMarkPaid", "CanMarkPaid", "can_mark_paid"]) ??
    (applicationStatus === "awaiting_payment" ||
      applicationStatus === "payment_rejected" ||
      (subExpired && applicationStatus !== "payment_pending") ||
      (isTrialing && applicationStatus === "approved"));

  return {
    status: status ?? fallback.status,
    isActive,
    applicationStatus,
    applicationPlan,
    trialEndsAt:
      pickStr(source, ["trialEndsAt", "TrialEndsAt", "trial_ends_at"]) ??
      fallback.trialEndsAt,
    expiresAt:
      pickStr(source, ["expiresAt", "ExpiresAt", "expires_at"]) ?? fallback.expiresAt,
    daysLeft:
      pickNum(source, ["daysLeft", "DaysLeft", "days_left"]) ?? fallback.daysLeft,
    canMarkPaid,
    canPay,
    paymentFlow,
  };
}

function normalizePaymentInfo(raw: unknown): SubscriptionPaymentInfo {
  if (!isRecord(raw)) return { ...DEFAULT_SUBSCRIPTION_PAYMENT_INFO };

  const source = isRecord(raw.data) ? raw.data : raw;
  return {
    qrImageUrl:
      pickStr(source, [
        "qrImageUrl",
        "QrImageUrl",
        "qr_image_url",
        "subscriptionQrImageUrl",
        "SubscriptionQrImageUrl",
      ]) ?? null,
    amount:
      pickNum(source, [
        "amount",
        "Amount",
        "subscriptionAmount",
        "SubscriptionAmount",
      ]) ?? null,
    currency:
      pickStr(source, ["currency", "Currency", "subscriptionCurrency"]) ?? "KZT",
    periodMonths:
      pickNum(source, ["periodMonths", "PeriodMonths", "period_months"]) ??
      DEFAULT_SUBSCRIPTION_PAYMENT_INFO.periodMonths,
    periodLabel:
      pickStr(source, ["periodLabel", "PeriodLabel", "period_label"]) ??
      DEFAULT_SUBSCRIPTION_PAYMENT_INFO.periodLabel,
    instructions:
      pickStr(source, [
        "instructions",
        "Instructions",
        "subscriptionPaymentInstructions",
        "SubscriptionPaymentInstructions",
      ]) ?? DEFAULT_SUBSCRIPTION_PAYMENT_INFO.instructions,
  };
}

const PAYMENT_INFO_API = "/subscription/payment-info";
const ADMIN_PAYMENT_API = "/admin/subscription-payment";

class SubscriptionService {
  async getMeSubscription(user: User | null): Promise<SubscriptionDetails> {
    try {
      const { data } = await api.get<unknown>("/users/me/subscription");
      return normalizeDetails(data, user);
    } catch {
      return detailsFromUser(user);
    }
  }

  async getPaymentInfo(): Promise<SubscriptionPaymentInfo> {
    try {
      const { data } = await api.get<unknown>(PAYMENT_INFO_API);
      return normalizePaymentInfo(data);
    } catch {
      return { ...DEFAULT_SUBSCRIPTION_PAYMENT_INFO };
    }
  }

  async getAdminPaymentSettings(): Promise<SubscriptionPaymentInfo> {
    try {
      const { data } = await api.get<unknown>(ADMIN_PAYMENT_API);
      return normalizePaymentInfo(data);
    } catch (error) {
      if (axios.isAxiosError(error) && error.response?.status === 404) {
        return this.getPaymentInfo();
      }
      throw error;
    }
  }

  async updateAdminPaymentSettings(
    payload: UpdateSubscriptionPaymentSettingsRequest,
  ): Promise<SubscriptionPaymentInfo> {
    const { data } = await api.patch<unknown>(ADMIN_PAYMENT_API, {
      qrImageUrl: payload.qrImageUrl.trim(),
      amount: payload.amount,
      currency: payload.currency.trim(),
      periodMonths: payload.periodMonths,
      instructions: payload.instructions.trim(),
    });
    return normalizePaymentInfo(data);
  }

  async markPaid(comment?: string): Promise<void> {
    await api.post("/users/me/subscription/mark-paid", comment?.trim() ? { comment } : {});
  }
}

export const subscriptionService = new SubscriptionService();
