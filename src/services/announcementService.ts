import { api } from '@/lib/api'
import { Announcement, AnnouncementStatus, CreateAnnouncementRequest, GetAnnouncementsParams, PaginatedResponse, UpdateAnnouncementRequest } from '@/types/announcement'

class AnnouncementService {
    async create(requestData: CreateAnnouncementRequest): Promise<Announcement> {
        const { data } = await api.post('/announcements', requestData)
        return data;
    }

    async update(id: number, requestData: UpdateAnnouncementRequest): Promise<Announcement> {
        const { data } = await api.patch(`/announcements/${id}`, requestData);
        return data;
    }

    async delete(id: number): Promise<any> {
        const { data } = await api.delete(`/announcements/${id}`);
        return data;
    }

    async toggleStatus(id: number, status: AnnouncementStatus): Promise<void> {
        return api.patch(`/announcements/${id}/status`, { status })
    }

    async getAll(userId?: number): Promise<Announcement> {
        const params = new URLSearchParams();

        if (userId) {
            params.append('userId', userId.toString());
        }

        const url = `/announcements${params.toString() ? `?${params.toString()}` : ''}`;

        const { data } = await api.get(url);

        return data;
    }

    async getById(id: number): Promise<Announcement> {
        return (await api.get(`/announcements/${id}`)).data
    }
}

export const announcementService = new AnnouncementService()