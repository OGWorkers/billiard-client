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
  const rawEmail = user.email ?? user.Email ?? user.mail ?? user.Mail;
  let email: string | undefined | null = undefined;
  if (rawEmail === null) {
    email = null;
  } else if (typeof rawEmail === "string") {
    email = rawEmail.trim() ? rawEmail : undefined;
  }
  return {
    firstName: pickStr(user, ["firstName", "FirstName", "first_name"]) ?? "",
    lastName: pickStr(user, ["lastName", "LastName", "last_name"]) ?? "",
    middleName: pickStr(user, ["middleName", "MiddleName", "middle_name"]) ?? "",
    phone:
      pickStr(user, ["phone", "Phone", "phoneNumber", "PhoneNumber", "mobile", "Mobile"]) ?? "",
    email,
  };
}

function hasPersonalSlice(
  p: Pick<
    JuridicalRegisterRequestData,
    "firstName" | "lastName" | "middleName" | "phone" | "email"
  >,
): boolean {
  const mail =
    p.email !== null && p.email !== undefined ? String(p.email).trim() : "";
  return Boolean(
    p.firstName?.trim() ||
      p.lastName?.trim() ||
      p.middleName?.trim() ||
      p.phone?.trim() ||
      mail,
  );
}

function isNonEmptyRecord(r: Record<string, unknown> | undefined): boolean {
  return Boolean(r && Object.keys(r).length > 0);
}

/**
 * Данные заявки на момент подачи (immutable snapshot). Не смешивать с live user.
 * Бэкенд может отдавать одно из имён полей; при отсутствии — используем legacy: вложенный user.
 */
function resolveApplicationSnapshot(flat: RawApplicationItem): Record<string, unknown> | undefined {
  const directCandidates = [
    asRecord(flat.snapshot),
    asRecord(flat.snapshotUser),
    asRecord(flat.snapshotUserData),
    asRecord(flat.applicationSnapshot),
    asRecord(flat.submittedData),
    asRecord(flat.requestPayload),
    asRecord(flat.payload),
    asRecord(flat.applicantSnapshot),
    asRecord(flat.applicantData),
    asRecord(flat.formSnapshot),
    asRecord(flat.juridicalSnapshot),
    asRecord(flat.meta),
  ];
  for (const c of directCandidates) {
    if (isNonEmptyRecord(c)) return c;
  }

  const dataObj = asRecord(flat.data);
  if (dataObj) {
    const nested =
      asRecord(dataObj.snapshot) ??
      asRecord(dataObj.snapshotUser) ??
      asRecord(dataObj.snapshotUserData) ??
      asRecord(dataObj.applicantSnapshot) ??
      asRecord(dataObj.formSnapshot);
    if (isNonEmptyRecord(nested)) return nested;

    if (
      pickStr(dataObj, ["firstName", "FirstName", "first_name"]) ||
      pickStr(dataObj, ["organizationName", "OrganizationName", "organization_name"]) ||
      pickStr(dataObj, ["phone", "Phone", "phoneNumber", "PhoneNumber"])
    ) {
      return dataObj;
    }
  }

  return undefined;
}

function pickOrgFromSource(source: Record<string, unknown> | undefined): {
  organizationName: string;
  organizationCode?: string;
  organizationType?: string;
} {
  if (!source) {
    return { organizationName: "" };
  }
  const organizationType = pickStr(source, [
    "organizationType",
    "OrganizationType",
    "organization_type",
  ]);
  const organizationCode = pickStr(source, [
    "organizationCode",
    "OrganizationCode",
    "organization_code",
    "bin",
    "BIN",
    "iin",
    "IIN",
  ]);
  return {
    organizationName:
      pickStr(source, ["organizationName", "OrganizationName", "organization_name"]) ?? "",
    organizationCode: organizationCode || undefined,
    organizationType: organizationType || undefined,
  };
}

function pickGeoGender(source: Record<string, unknown> | undefined): {
  gender?: string;
  country?: string;
  city?: string;
} {
  if (!source) return {};
  return {
    gender: pickStr(source, ["gender", "Gender"]),
    country: pickStr(source, ["country", "Country", "countryCode", "CountryCode"]),
    city: pickStr(source, ["city", "City"]),
  };
}

function firstNonEmptyStr(...values: (string | undefined)[]): string | undefined {
  for (const v of values) {
    if (typeof v === "string" && v.trim()) return v.trim();
  }
  return undefined;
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
  const snapshot = resolveApplicationSnapshot(flat);
  const userObj = asRecord(flat.user) ?? asRecord(flat.User);
  const dataObj = asRecord(flat.data);
  const userPersonalPrime = userObj ? normalizeUserSlice(userObj) : null;

  const orgFromSnapshot = snapshot ? pickOrgFromSource(snapshot) : null;
  const orgFromData = dataObj ? pickOrgFromSource(dataObj) : null;
  const orgFromFlat = pickOrgFromSource(flat);

  const organizationName =
    (orgFromSnapshot?.organizationName?.trim()
      ? orgFromSnapshot.organizationName
      : undefined) ??
    (orgFromData?.organizationName?.trim() ? orgFromData.organizationName : undefined) ??
    orgFromFlat.organizationName ??
    "";

  const organizationCode =
    orgFromSnapshot?.organizationCode ??
    orgFromData?.organizationCode ??
    orgFromFlat.organizationCode ??
    undefined;
  const organizationType =
    orgFromSnapshot?.organizationType ??
    orgFromData?.organizationType ??
    orgFromFlat.organizationType ??
    undefined;

  /**
   * GET /admin/applications (camelCase): ФИО и контакты в items[].user.
   * Legacy: snapshot / data / корень ответа; user — запасной источник.
   */
  let personal = normalizeUserSlice(undefined);
  if (userPersonalPrime && hasPersonalSlice(userPersonalPrime)) {
    personal = userPersonalPrime;
  } else {
    personal = snapshot ? normalizeUserSlice(snapshot) : normalizeUserSlice(undefined);
    if (!hasPersonalSlice(personal) && dataObj) {
      const fromData = normalizeUserSlice(dataObj);
      if (hasPersonalSlice(fromData)) {
        personal = fromData;
      } else {
        const nestedSnap = resolveApplicationSnapshot(dataObj as RawApplicationItem);
        if (nestedSnap) personal = normalizeUserSlice(nestedSnap);
      }
    }
    if (!hasPersonalSlice(personal)) {
      const fromFlat = normalizeUserSlice(flat);
      if (hasPersonalSlice(fromFlat)) personal = fromFlat;
    }
    if (!hasPersonalSlice(personal) && userObj) {
      personal = normalizeUserSlice(userObj);
    }
  }

  const ggSnap = pickGeoGender(snapshot);
  const ggData = pickGeoGender(dataObj);
  const ggFlat = pickGeoGender(flat);
  const ggUser = pickGeoGender(userObj);

  const gender = firstNonEmptyStr(
    ggSnap.gender,
    ggData.gender,
    ggFlat.gender,
    ggUser.gender,
  );
  const country = firstNonEmptyStr(
    ggSnap.country,
    ggData.country,
    ggFlat.country,
    ggUser.country,
  );
  const city = firstNonEmptyStr(ggSnap.city, ggData.city, ggFlat.city, ggUser.city);

  const clubIdResolved =
    coerceId(flat.clubId) ??
    coerceId(flat.ClubID) ??
    coerceId(dataObj?.clubId as unknown) ??
    coerceId(dataObj?.ClubID as unknown) ??
    coerceId(flat.club) ??
    coerceId(flat.Club);

  const clubName =
    pickStr(flat, ["clubName", "ClubName", "club_name"]) ??
    pickStr(asRecord(dataObj) ?? {}, ["clubName", "ClubName", "club_name"]);

  const data: JuridicalRegisterRequestData = {
    ...personal,
    organizationName,
    organizationCode,
    organizationType,
    gender,
    country,
    city,
    clubId: clubIdResolved !== undefined ? clubIdResolved : null,
    ...(clubName ? { clubName } : {}),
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
