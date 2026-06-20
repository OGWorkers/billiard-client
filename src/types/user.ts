


/** Настройки аккаунта (только для владельца, GET /users/me/settings). */
export type UserMeSettings = {
  email: string | null;
  /** Реальный номер; может быть пустой строкой */
  phone: string;
  showEmail: boolean;
  showPhoneNumber: boolean;
};

export type UserPrivacyPatchRequest = Partial<{
  showEmail: boolean;
  showPhoneNumber: boolean;
}>;

export type Subscription = {
    status: "trialing" | "active" | "expired" | "cancelled";
    isActive: boolean;
    trialEndsAt?: string | null;
    expiresAt?: string | null;
    daysLeft?: number | null;
    organizationName?: string;
    organizationType?: string;
    organizationCode?: string;
};

export type User = {
    id: number;

    type: "juridical" | "physical";
    subscription?: Subscription | null;
    firstName: string;
    lastName: string;
    middleName?: string;

    photoUrl?: string;

    email?: string | null;
    phone?: string | null;
    clubs: ManagedClub[];

    gender: string;
    country: string;
    city: string;

    rating: number;
    wins: number;
    matches: number;
    winsProcent: number;

    recentRatingDelta?: number | null;
    lastRatingChangeAt?: string | null;

    birthDate: string;
    createdAt: string;
    updatedAt: string;

    ratings: UserRating[];
};

type UserRating = {
    category: string;

    firstPlaces: number;
    secondPlaces: number;
    thirdPlaces: number;

    rating: number;
    rank: number;

    matchesPlayed: number;
    losses: number;
    wins: number;
    winsProcent: number;
}


export type RegisterRequest = {
    firstName: string;
    lastName: string;
    middleName?: string;

    birthDate?: string;
    userType: "physical" | "juridical";
    
    // Поля только для юридического лица
    organizationName?: string;
    organizationCode?: string; // БИН/ИИН (12 цифр)
    organizationType?: "too" | "ip"; // Тип организации
    
    email: string;
    phone: string;

    // Gender обязателен для всех типов пользователей
    gender: string;
    city: string;
    countryCode: string;

    password: string;

    /**
     * Клуб при регистрации как юрлицо / физлицо.
     * Допустимы оба ключа; если переданы оба, на бэке приоритет у clubId.
     * Значение — число или строка с числом (например "15").
     */
    clubId?: number | string;
    club?: number | string;
};

export type UserUpdateRequest = {
    firstName: string;
    lastName: string;
    middleName?: string;

    photoUrl?: string;

    birthDate?: string;

    email: string;
    phone: string;

    gender: string;
    country: string;
    city: string;
};

export type SubscriptionPlan = "trial" | "paid";

export type JuridicalApplicationRequest = {
    organizationName: string;
    organizationCode: string;
    organizationType: "too" | "ip";
    firstName: string;
    lastName: string;
    middleName: string;
    email: string;
    phone: string;
    gender: string;
    city: string;
    countryCode: string;
    clubId?: number;
    plan?: SubscriptionPlan;
    payerName?: string;
};

export type UserShort = {
  id: number;
  firstName: string;
  lastName: string;
  photoUrl?: string | null;
};

// Тип заявки
export type RequestType =
    | "register_juridical" // заявка на регистрацию юрлица
    | "create_club"        // заявка на создание клуба
    | "support_ticket"     // обращение в поддержку
    | "tournament_entry"   // заявка на участие в турнире
    | "club_membership"    // заявка на вступление в клуб

export type RequestStatus =
    | "pending"
    | "approved"
    | "rejected" // отклонена админом
    | "cancelled" // отменена пользователем
    | "processed" // обработана, но не имеет статуса, например для поддержки.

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

// Заявка на регистрацию юрлица
export type JuridicalRegisterRequestData = {
    firstName: string;
    lastName: string;
    middleName: string;

    organizationName: string;
    organizationCode?: string;
    organizationType?: string;

    phone: string;
    email?: string;
};

export type LoginRequest = {
    phone: string;
    password: string;
};

export type ChangePasswordRequest = {
    oldPassword: string;
    newPassword: string;
};

export type LoginResponse = {
    accessToken: string;
    user: User;
};

export type ClubManagerResponse = {
    id: number;
    firstName: string;
    lastName: string;
    photoUrl: string;
}

export type ManagedClub = {
    id: number;
    slug?: string;
    name: string;
    photoUrl?: string;
}

