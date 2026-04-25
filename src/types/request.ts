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

export type Request<TData = any> = {
    id: number;
    type: RequestType;
    status: RequestStatus;
    createdAt: string; // ISO string
    updatedAt: string; // ISO string

    // Внешний ID, к которому относится заявка
    userId: string;
    relatedId?: string;

    // Данные заявки (по типу)
    data: TData;

    // Для админа
    comment?: string; // комментарий от админа при обработке
};

// Заявка на регистрацию юрлица
export type JuridicalRegisterRequestData = {
    organizationName: string;
    businessIdNumber: string;
    individualIdNumber: string;

    phone: string;
    email?: string;
};

// Заявка на создание клуба
export type CreateClubRequestData = {
    clubName: string;
    city: string;
    country: string;
    address: string;
    phone: string;
    description: string;
};

// Обращение в поддержку
export type SupportTicketRequestData = {
    subject: string;
    message: string;
    category: string; // "general", "tournament", "club", "billing"
};

// Заявка на участие в турнире
export type TournamentEntryRequestData = {
    tournamentId: string;
    tournamentName: string;
    playerName: string;
    birthDate: string;
    gender: "male" | "female" | "other";
    clubId?: string;
    rankId?: string;
    experienceLevel?: string;
};

// Заявка на вступление в клуб
export type ClubMembershipRequestData = {
    clubId: string;
    clubName: string;
    message?: string;
};