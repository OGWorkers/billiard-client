import axios from "axios";
import { api } from "@/lib/api";
import { tokenService } from "@/lib/tokenService";
import {
  GetRequestsResponse,
  JuridicalApplicationAdminAction,
  ClubApplicationAdminAction,
  JuridicalRegisterRequestData,
  CreateClubRequestData,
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

const RECEIVED_AT_KEYS = [
  "createdAt",
  "CreatedAt",
  "created_at",
  "submittedAt",
  "SubmittedAt",
  "submitted_at",
  "receivedAt",
  "ReceivedAt",
  "received_at",
];

const UPDATED_AT_KEYS = [
  "updatedAt",
  "UpdatedAt",
  "updated_at",
  ...RECEIVED_AT_KEYS,
];

function resolveIsoDate(
  keys: string[],
  ...sources: (Record<string, unknown> | null | undefined)[]
): string {
  for (const src of sources) {
    if (!src) continue;
    const s = pickStr(src, keys);
    if (s) return s;
  }
  return "";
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
  const allowed: RequestStatus[] = [
    "pending",
    "pending_review",
    "awaiting_payment",
    "payment_pending",
    "payment_rejected",
    "approved",
    "rejected",
    "cancelled",
    "processed",
  ];
  if (allowed.includes(s as RequestStatus)) {
    return s as RequestStatus;
  }
  return "pending";
}

function normalizePlan(value: unknown): "trial" | "paid" | undefined {
  if (typeof value !== "string") return undefined;
  const s = value.toLowerCase();
  if (s === "trial" || s === "paid") return s;
  return undefined;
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

  const plan =
    normalizePlan(flat.plan) ??
    normalizePlan(flat.Plan) ??
    normalizePlan(dataObj?.plan) ??
    normalizePlan(dataObj?.Plan);

  const subscriptionStatus = pickStr(flat, [
    "subscriptionStatus",
    "SubscriptionStatus",
    "subscription_status",
  ]);

  const payerName =
    pickStr(flat, ["payerName", "PayerName", "payer_name"]) ??
    pickStr(asRecord(dataObj) ?? {}, ["payerName", "PayerName", "payer_name"]);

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
    ...(plan ? { plan } : {}),
    ...(payerName ? { payerName } : {}),
    ...(subscriptionStatus ? { subscriptionStatus } : {}),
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
    createdAt: resolveIsoDate(RECEIVED_AT_KEYS, flat, snapshot, dataObj, userObj),
    updatedAt: resolveIsoDate(UPDATED_AT_KEYS, flat, snapshot, dataObj, userObj),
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

  async getClubApplications(
    status?: RequestStatus | "all",
    page = 1,
    limit = 20,
  ): Promise<{ requests: Request<CreateClubRequestData>[]; total: number; page: number; limit: number }> {
    const params: Record<string, string | number> = { page, limit };
    if (status && status !== "all") {
      params.status = status;
    }

    const res = await api.get<Record<string, unknown>>(`${ADMIN_API}/club-applications`, { params });
    const body = res.data ?? {};
    const rawList = (body.items ?? body.Items ?? []) as RawApplicationItem[];

    const requests = rawList.map((raw): Request<CreateClubRequestData> => {
      const user = asRecord(raw.user) ?? asRecord(raw.User);
      const applicantName = user
        ? [pickStr(user, ["firstName", "FirstName"]), pickStr(user, ["lastName", "LastName"])]
            .filter(Boolean)
            .join(" ")
            .trim()
        : "";
      return {
        id: pickNum(raw, ["id", "ID"]),
        type: "create_club",
        status: normalizeStatus(raw.status ?? raw.Status),
        createdAt: resolveIsoDate(RECEIVED_AT_KEYS, raw),
        updatedAt: resolveIsoDate(UPDATED_AT_KEYS, raw),
        userId: pickNum(raw, ["userId", "UserID", "user_id"]),
        data: {
          name: pickStr(raw, ["name", "Name"]) ?? "",
          description: pickStr(raw, ["description", "Description"]) ?? "",
          countryCode: pickStr(raw, ["countryCode", "CountryCode", "country_code"]) ?? "",
          city: pickStr(raw, ["city", "City"]) ?? "",
          address: pickStr(raw, ["address", "Address"]) ?? "",
          contactPhone: pickStr(raw, ["contactPhone", "ContactPhone", "contact_phone"]) ?? null,
          latitude: pickNumberField(raw, ["latitude", "Latitude"]),
          longitude: pickNumberField(raw, ["longitude", "Longitude"]),
        },
        comment: pickStr(raw, ["adminComment", "AdminComment", "admin_comment", "comment"]),
        ...(applicantName ? { relatedId: applicantName } : {}),
      };
    });

    return {
      requests,
      total: pickNumberField(body, ["total", "Total"]) ?? requests.length,
      page: pickNumberField(body, ["page", "Page"]) ?? page,
      limit: pickNumberField(body, ["limit", "Limit"]) ?? limit,
    };
  }

  async updateClubApplicationAction(
    id: number,
    action: ClubApplicationAdminAction,
    comment?: string,
  ): Promise<void> {
    await api.patch(`${ADMIN_API}/club-applications/${id}`, {
      action,
      comment: comment ?? "",
    });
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

  async updateJuridicalApplicationAction(
    id: number,
    action: JuridicalApplicationAdminAction,
    comment?: string,
  ): Promise<void> {
    const commentText = comment ?? "";
    const url = `${ADMIN_API}/applications/${id}`;

    const actionToStatus: Record<JuridicalApplicationAdminAction, RequestStatus> = {
      approve_data: "awaiting_payment",
      confirm_payment: "approved",
      reject_payment: "payment_rejected",
      reject: "rejected",
    };

    const legacyStatus: Record<JuridicalApplicationAdminAction, "approved" | "rejected"> = {
      approve_data: "approved",
      confirm_payment: "approved",
      reject_payment: "rejected",
      reject: "rejected",
    };

    const payloads: Record<string, unknown>[] = [
      { status: actionToStatus[action], comment: commentText },
      { action, comment: commentText },
      { status: legacyStatus[action], comment: commentText },
    ];

    let lastError: unknown;
    for (const body of payloads) {
      try {
        await api.patch(url, body);
        return;
      } catch (error) {
        lastError = error;
        if (!axios.isAxiosError(error) || error.response?.status !== 400) {
          throw error;
        }
      }
    }

    throw lastError;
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
