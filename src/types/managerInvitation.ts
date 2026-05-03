/** accepted — устаревший синоним approved (миграция на бэке); в PATCH по-прежнему можно принять accepted. */
export type ManagerInvitationStatus =
  | "pending"
  | "accepted"
  | "approved"
  | "rejected"
  | "cancelled";

export type ManagerInvitationPerson = {
  id: number;
  firstName: string;
  lastName: string;
  photoUrl?: string | null;
};

/** Ответ API ManagerInvitationResponse */
export type ManagerInvitation = {
  id: number;
  clubId: number;
  clubSlug?: string;
  clubName: string;
  senderId: number;
  recipientId: number;
  status: ManagerInvitationStatus;
  createdAt: string;
  updatedAt: string;
  expiresAt: string;
  sender?: ManagerInvitationPerson | null;
  recipient?: ManagerInvitationPerson | null;
};

/** GET /users/search/juridical */
export type JuridicalSearchUser = {
  id: number;
  firstName: string;
  lastName: string;
  photoUrl: string | null;
};
