import { api } from "@/lib/api";
import type { ManagerInvitation } from "@/types/managerInvitation";

class ManagerInvitationService {
  async create(clubId: number, userId: number): Promise<ManagerInvitation> {
    const { data } = await api.post<ManagerInvitation>(
      `/clubs/${clubId}/manager-invitations`,
      { userId },
    );
    return data;
  }

  async respond(
    invitationId: number,
    status: "accepted" | "rejected",
  ): Promise<void> {
    await api.patch(`/manager-invitations/${invitationId}`, { status });
  }

  async getIncoming(): Promise<ManagerInvitation[]> {
    const { data } = await api.get<ManagerInvitation[]>(
      "/users/me/manager-invitations/incoming",
    );
    return Array.isArray(data) ? data : [];
  }

  async getOutgoing(): Promise<ManagerInvitation[]> {
    const { data } = await api.get<ManagerInvitation[]>(
      "/users/me/manager-invitations/outgoing",
    );
    return Array.isArray(data) ? data : [];
  }
}

export const managerInvitationService = new ManagerInvitationService();
