import type { Subscription, SubscriptionPlan } from "@/types/user";

/** Статус заявки register_juridical (этапы проверки данных и оплаты). */
export type SubscriptionApplicationStatus =
  | "pending"
  | "pending_review"
  | "awaiting_payment"
  | "payment_pending"
  | "payment_rejected"
  | "approved"
  | "rejected"
  | "cancelled";

export type SubscriptionPaymentFlow = "initial" | "renewal" | "upgrade" | null;

export type JuridicalApplication = {
  id: number;
  status: SubscriptionApplicationStatus;
  plan?: SubscriptionPlan | null;
  organizationName: string;
  organizationType: string;
  organizationCode: string;
  clubId?: number | null;
  adminComment?: string;
  createdAt: string;
  updatedAt: string;
};

export type SubscriptionDetails = {
  status: Subscription["status"] | null;
  isActive: boolean;
  applicationStatus: SubscriptionApplicationStatus | null;
  applicationPlan: "trial" | "paid" | null;
  trialEndsAt: string | null;
  expiresAt: string | null;
  daysLeft: number | null;
  canMarkPaid: boolean;
  canPay: boolean;
  paymentFlow: SubscriptionPaymentFlow;
};

export type SubscriptionPaymentInfo = {
  qrImageUrl: string | null;
  amount: number | null;
  currency: string;
  periodMonths: number | null;
  periodLabel: string;
  instructions: string | null;
};

export type UpdateSubscriptionPaymentSettingsRequest = {
  qrImageUrl: string;
  amount: number;
  currency: string;
  periodMonths: number;
  instructions: string;
};

export type SubscriptionPageView =
  | "application_form"
  | "pending_review"
  | "awaiting_payment"
  | "payment_pending"
  | "payment_rejected"
  | "active"
  | "renewal"
  | "upgrade";

export const DEFAULT_SUBSCRIPTION_PAYMENT_INFO: SubscriptionPaymentInfo = {
  qrImageUrl: null,
  amount: null,
  currency: "KZT",
  periodMonths: 1,
  periodLabel: "1 месяц",
  instructions:
    "Отсканируйте QR-код в приложении Kaspi или вашего банка и переведите указанную сумму. Оплата проверяется администратором вручную.",
};
