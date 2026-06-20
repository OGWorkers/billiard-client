import axios from "axios";
import { api } from "@/lib/api";
import type { JuridicalApplication, SubscriptionApplicationStatus } from "@/types/subscription";
import type { SubscriptionPlan } from "@/types/user";

function normalizeStatus(value: unknown): SubscriptionApplicationStatus {
  const s = String(value ?? "").toLowerCase();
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
    : "pending_review";
}

function normalizePlan(value: unknown): SubscriptionPlan | null {
  if (value === "trial" || value === "paid") return value;
  return null;
}

function normalizeJuridicalApplication(raw: unknown): JuridicalApplication | null {
  if (!raw || typeof raw !== "object") return null;
  const obj = raw as Record<string, unknown>;
  const id = Number(obj.id ?? obj.ID ?? 0);
  if (!Number.isFinite(id) || id <= 0) return null;

  return {
    id,
    status: normalizeStatus(obj.status ?? obj.Status),
    plan: normalizePlan(obj.plan ?? obj.Plan),
    organizationName: String(obj.organizationName ?? obj.OrganizationName ?? ""),
    organizationType: String(obj.organizationType ?? obj.OrganizationType ?? ""),
    organizationCode: String(obj.organizationCode ?? obj.OrganizationCode ?? ""),
    clubId: typeof obj.clubId === "number" ? obj.clubId : null,
    adminComment:
      typeof obj.adminComment === "string" && obj.adminComment.trim()
        ? obj.adminComment.trim()
        : undefined,
    createdAt: String(obj.createdAt ?? obj.CreatedAt ?? ""),
    updatedAt: String(obj.updatedAt ?? obj.UpdatedAt ?? ""),
  };
}

class JuridicalApplicationService {
  async getMy(): Promise<JuridicalApplication | null> {
    try {
      const { data } = await api.get<unknown>("/users/me/application");
      return normalizeJuridicalApplication(data);
    } catch (error) {
      if (axios.isAxiosError(error) && error.response?.status === 404) {
        return null;
      }
      throw error;
    }
  }
}

export const juridicalApplicationService = new JuridicalApplicationService();
