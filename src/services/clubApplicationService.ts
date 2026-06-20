import { api } from "@/lib/api";
import type { ClubApplication, CreateClubRequest } from "@/types/club";

function normalizeClubApplication(raw: Record<string, unknown>): ClubApplication | null {
  const id = Number(raw.id ?? 0);
  if (!Number.isFinite(id) || id <= 0) return null;
  const status = String(raw.status ?? "pending_review");
  return {
    id,
    status: status as ClubApplication["status"],
    name: String(raw.name ?? ""),
    description: String(raw.description ?? ""),
    countryCode: String(raw.countryCode ?? ""),
    city: String(raw.city ?? ""),
    address: String(raw.address ?? ""),
    latitude: typeof raw.latitude === "number" ? raw.latitude : null,
    longitude: typeof raw.longitude === "number" ? raw.longitude : null,
    contactPhone:
      raw.contactPhone === null || raw.contactPhone === undefined
        ? null
        : String(raw.contactPhone),
    clubId: typeof raw.clubId === "number" ? raw.clubId : null,
    adminComment: raw.adminComment ? String(raw.adminComment) : undefined,
    createdAt: String(raw.createdAt ?? ""),
    updatedAt: String(raw.updatedAt ?? ""),
  };
}

class ClubApplicationService {
  async submit(payload: CreateClubRequest): Promise<ClubApplication> {
    const { data } = await api.post<Record<string, unknown>>("/users/me/club-application", payload);
    const app = normalizeClubApplication(data);
    if (!app) {
      throw new Error("Некорректный ответ сервера");
    }
    return app;
  }

  async getMy(): Promise<ClubApplication | null> {
    const { data } = await api.get<{ application?: Record<string, unknown> | null }>(
      "/users/me/club-application",
    );
    if (!data.application) return null;
    return normalizeClubApplication(data.application);
  }

  async cancelMy(): Promise<void> {
    await api.delete("/users/me/club-application");
  }
}

export const clubApplicationService = new ClubApplicationService();
