import { api } from "@/lib/api";
import { tokenService } from "@/lib/tokenService";
import {
  GetRequestsResponse,
  JuridicalRegisterRequestData,
  Request,
  RequestStatus,
} from "@/types/request";
import type {
  AdminStatsResponse,
  AnnouncmentsStats,
  ClubsStats,
  TournamentsStats,
  UsersStats,
} from "@/types/stats";

const ADMIN_API = "/admin";

function coerceId(value: unknown): number | undefined {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "string" && value.trim() !== "") {
    const n = Number(value);
    if (Number.isFinite(n)) return n;
  }
  return undefined;
}

function pickStr(obj: Record<string, unknown>, keys: string[]): string | undefined {
  for (const k of keys) {
    if (!(k in obj)) continue;
    const v = obj[k];
    if (typeof v === "string") return v;
  }
  return undefined;
}

function pickIsoDate(obj: Record<string, unknown>, keys: string[]): string {
  const s = pickStr(obj, keys);
  if (s && s.length > 0) return s;
  return new Date(0).toISOString();
}

function pickNumberField(obj: Record<string, unknown>, keys: string[]): number | undefined {
  for (const k of keys) {
    if (!(k in obj)) continue;
    const n = coerceId(obj[k]);
    if (n !== undefined) return n;
  }
  return undefined;
}

function pickNum(obj: Record<string, unknown>, keys: string[]): number {
  return pickNumberField(obj, keys) ?? 0;
}

function asRecord(v: unknown): Record<string, unknown> | undefined {
  if (v && typeof v === "object" && !Array.isArray(v)) {
    return v as Record<string, unknown>;
  }
  return undefined;
}

type RawApplicationItem = Record<string, unknown>;

function normalizeUserSlice(user: Record<string, unknown> | undefined): Pick<
  JuridicalRegisterRequestData,
  "firstName" | "lastName" | "middleName" | "phone" | "email"
> {
  if (!user) {
    return {
      firstName: "",
      lastName: "",
      middleName: "",
      phone: "",
      email: undefined,
    };
  }
  return {
    firstName: pickStr(user, ["firstName", "FirstName", "first_name"]) ?? "",
    lastName: pickStr(user, ["lastName", "LastName", "last_name"]) ?? "",
    middleName: pickStr(user, ["middleName", "MiddleName", "middle_name"]) ?? "",
    phone: pickStr(user, ["phone", "Phone"]) ?? "",
    email: pickStr(user, ["email", "Email"]),
  };
}

function normalizeStatus(v: unknown): RequestStatus {
  if (typeof v !== "string" || !v) return "pending";
  const s = v.toLowerCase();
  if (
    s === "pending" ||
    s === "approved" ||
    s === "rejected" ||
    s === "cancelled" ||
    s === "processed"
  ) {
    return s;
  }
  return "pending";
}

function normalizeApplicationItem(raw: RawApplicationItem): Request<JuridicalRegisterRequestData> {
  const flat = raw;
  const userObj = asRecord(flat.user) ?? asRecord(flat.User);
  const u = normalizeUserSlice(userObj);
  const data: JuridicalRegisterRequestData = {
    ...u,
    organizationName:
      pickStr(flat, ["organizationName", "OrganizationName", "organization_name"]) ?? "",
    organizationCode: pickStr(flat, ["organizationCode", "OrganizationCode", "organization_code"]),
    organizationType: pickStr(flat, ["organizationType", "OrganizationType", "organization_type"]),
  };

  const resolvedId =
    coerceId(flat.id) ??
    coerceId(flat.ID) ??
    coerceId(flat.applicationId) ??
    coerceId(flat.application_id) ??
    0;

  return {
    id: resolvedId,
    type: "register_juridical",
    status: normalizeStatus(flat.status ?? flat.Status),
    createdAt: pickIsoDate(flat, ["createdAt", "CreatedAt", "created_at"]),
    updatedAt: pickIsoDate(flat, [
      "updatedAt",
      "UpdatedAt",
      "updated_at",
      "createdAt",
      "CreatedAt",
      "created_at",
    ]),
    userId: pickNum(flat, ["userId", "UserID", "user_id"]),
    data,
    comment: pickStr(flat, ["adminComment", "AdminComment", "admin_comment", "comment"]),
  };
}

function normUsers(o: Record<string, unknown> | undefined): UsersStats {
  if (!o) return { total: 0, individual: 0, juridical: 0 };
  return {
    total: pickNum(o, ["total", "Total"]),
    individual: pickNum(o, ["individual", "Individual"]),
    juridical: pickNum(o, ["juridical", "Juridical"]),
  };
}

function normClubs(o: Record<string, unknown> | undefined): ClubsStats {
  if (!o) return { total: 0, active: 0, inactive: 0 };
  return {
    total: pickNum(o, ["total", "Total"]),
    active: pickNum(o, ["active", "Active"]),
    inactive: pickNum(o, ["inactive", "Inactive"]),
  };
}

function normTournaments(o: Record<string, unknown> | undefined): TournamentsStats {
  if (!o) return { total: 0, upcoming: 0, ongoing: 0, finished: 0 };
  return {
    total: pickNum(o, ["total", "Total"]),
    upcoming: pickNum(o, ["upcoming", "Upcoming"]),
    ongoing: pickNum(o, ["ongoing", "Ongoing"]),
    finished: pickNum(o, ["finished", "Finished"]),
  };
}

function normAnnouncments(o: Record<string, unknown> | undefined): AnnouncmentsStats {
  if (!o) return { total: 0, active: 0, inactive: 0 };
  return {
    total: pickNum(o, ["total", "Total"]),
    active: pickNum(o, ["active", "Active"]),
    inactive: pickNum(o, ["inactive", "Inactive"]),
  };
}

function normalizeAdminStats(body: Record<string, unknown>): AdminStatsResponse {
  return {
    users: normUsers(asRecord(body.users) ?? asRecord(body.Users)),
    clubs: normClubs(asRecord(body.clubs) ?? asRecord(body.Clubs)),
    tournaments: normTournaments(asRecord(body.tournaments) ?? asRecord(body.Tournaments)),
    announcments: normAnnouncments(
      asRecord(body.announcments) ??
        asRecord(body.announcements) ??
        asRecord(body.Announcments) ??
        asRecord(body.Announcements),
    ),
  };
}

class AdminService {
  async login(email: string, password: string): Promise<void> {
    const { data } = await api.post<Record<string, unknown>>(`${ADMIN_API}/login`, {
      email,
      password,
    });
    const token = pickStr(data ?? {}, ["token", "Token", "access_token", "AccessToken"]);
    if (!token) {
      throw new Error("Ответ сервера без токена");
    }
    tokenService.set(token);
  }

  logout(): void {
    tokenService.clear();
  }

  async getJuridicalRequests(
    status?: RequestStatus | "all",
    page = 1,
    limit = 10,
  ): Promise<GetRequestsResponse> {
    const params: Record<string, string | number> = { page, limit };
    if (status && status !== "all") {
      params.status = status;
    }

    const res = await api.get<Record<string, unknown>>(`${ADMIN_API}/applications`, { params });
    const body = res.data ?? {};
    const rawList = (body.items ?? body.Items ?? []) as RawApplicationItem[];
    const requests = rawList.map((r) => normalizeApplicationItem(r));

    return {
      requests,
      total: pickNumberField(body, ["total", "Total"]) ?? requests.length,
      page: pickNumberField(body, ["page", "Page"]) ?? page,
      limit: pickNumberField(body, ["limit", "Limit"]) ?? limit,
    };
  }

  async getAdminStats(): Promise<AdminStatsResponse> {
    const { data } = await api.get<Record<string, unknown>>(`${ADMIN_API}/stats`);
    return normalizeAdminStats(data ?? {});
  }

  async updateJuridicalRequestStatus(
    id: number,
    status: Extract<RequestStatus, "approved" | "rejected">,
    comment?: string,
  ): Promise<void> {
    await api.patch(`${ADMIN_API}/applications/${id}`, {
      status,
      comment: comment ?? "",
    });
  }

  async updateRequestStatus(
    id: number,
    status: RequestStatus,
    comment?: string,
  ): Promise<void> {
    if (status !== "approved" && status !== "rejected") {
      throw new Error("Допустимы только статусы approved или rejected");
    }
    await this.updateJuridicalRequestStatus(id, status, comment);
  }
}

export const adminService = new AdminService();
