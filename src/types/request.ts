// Тип заявки
export type RequestType =
    | "register_juridical" // заявка на регистрацию юрлица
    | "create_club"        // заявка на создание клуба
    | "support_ticket"     // обращение в поддержку
    | "tournament_entry"   // заявка на участие в турнире
    | "club_membership"    // заявка на вступление в клуб

export type RequestStatus =
    | "pending"
    | "pending_review"
    | "awaiting_payment"
    | "payment_pending"
    | "payment_rejected"
    | "approved"
    | "rejected" // отклонена админом
    | "cancelled" // отклонена пользователем
    | "processed" // обработана, но не имеет статуса, например для поддержки.

export type JuridicalApplicationAdminAction =
    | "approve_data"
    | "confirm_payment"
    | "reject_payment"
    | "reject";

export type ClubApplicationAdminAction = "approve" | "reject";

export type Request<TData = unknown> = {
    id: number;
    type: RequestType;
    status: RequestStatus;
    createdAt: string; // ISO string
    updatedAt: string; // ISO string

    // Внешний ID, к которому относится заявка
    userId: number;
    relatedId?: string;

    // Данные заявки (по типу)
    data: TData;

    // Для админа
    comment?: string; // комментарий от админа при обработке
};

export type GetRequestsResponse = {
  requests: Request[];
  total: number;
  page: number;
  limit: number;
};

// Заявка на регистрацию юрлица / смену физ → юр (данные для админки — snapshot + поля ответа API)
export type JuridicalRegisterRequestData = {
    firstName: string;
    lastName: string;
    middleName: string;

    organizationName: string;
    /** БИН (ТОО) или ИИН (ИП) — одно поле в ответе API */
    organizationCode?: string;
    /** Форма: too | ip и т.п. */
    organizationType?: string;

    phone: string;
    /** У физлица без почты в регистрации может быть null */
    email?: string | null;

    gender?: string;
    country?: string;
    city?: string;

    /** Клуб, указанный в заявке (если есть) */
    clubId?: number | null;
    /** Название клуба при привязке в БД (ответ админки GET /admin/applications) */
    clubName?: string;
    /** Способ оформления: trial | paid */
    plan?: "trial" | "paid";
    /** ФИО плательщика при оплате по QR */
    payerName?: string;
    /** Статус подписки пользователя (trialing | active | expired | cancelled) */
    subscriptionStatus?: string;
};

// Заявка на создание клуба
export type CreateClubRequestData = {
    name: string;
    description: string;

    photoUrl?: string;

    countryCode: string;
    city: string;
    address: string;
    latitude?: number;
    longitude?: number;

    contactPhone?: string | null;
};

// Обращение в поддержку
export type SupportTicketRequestData = {
    firstName: string;
    email: string;
    category: "question" | "problem" | "feedback";
    message: string;
};

// Заявка на участие в турнире
export type TournamentEntryRequestData = {
    tournamentId: number;

    firstName: string;
    lastName: string;
    midleName?: string;
    birthDate: string; // ISO string

    email: string;
    phone: string;

    country: string;
    city: string;

    gender: string;

    description: string;
};

// Заявка на вступление в клуб
export type ClubMembershipRequestData = {
    clubId: string;
    clubName: string;
    message?: string;
};