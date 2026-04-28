import { api } from "@/lib/api";

export interface AnnouncementUpdateStatusRequest {
  id: number;
  isActive: boolean;
}

export async function updateAnnouncementStatus(request: AnnouncementUpdateStatusRequest): Promise<void> {
  await api.patch(`/announcements/${request.id}/status`, {
    is_active: request.isActive,
  });
}
