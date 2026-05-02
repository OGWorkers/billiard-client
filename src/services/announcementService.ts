import { api } from '@/lib/api'
import {
    Announcement,
    AnnouncementListItem,
    AnnouncementStatus,
    CreateAnnouncementRequest,
    GetAnnouncementsParams,
    PaginatedResponse,
    UpdateAnnouncementRequest,
} from '@/types/announcement'

class AnnouncementService {
    async create(requestData: CreateAnnouncementRequest): Promise<Announcement> {
        const { data } = await api.post('/announcements', requestData)
        return data;
    }

    async update(id: number, requestData: UpdateAnnouncementRequest): Promise<Announcement> {
        const { data } = await api.patch(`/announcements/${id}`, requestData);
        return data;
    }

    async delete(id: number): Promise<unknown> {
        const { data } = await api.delete(`/announcements/${id}`);
        return data;
    }

    async toggleStatus(id: number, status: AnnouncementStatus): Promise<void> {
        await api.patch(`/announcements/${id}/status`, { status })
    }

    async getAll(params: GetAnnouncementsParams): Promise<PaginatedResponse<AnnouncementListItem>> {
        const {
            page,
            limit,
            category,
            subcategory,
            status,
            city,
            priceMin,
            priceMax,
            condition,
            search,
            priceType,
            sort,
            order,
        } = params;

        const queryParams = new URLSearchParams();

        queryParams.append('page', page.toString());
        queryParams.append('limit', limit.toString());
        if (category) queryParams.append('category', category);
        if (subcategory) queryParams.append('subcategory', subcategory);
        if (status) queryParams.append('status', status);
        if (city) queryParams.append('city', city);
        if (priceMin !== undefined) queryParams.append('priceMin', priceMin.toString());
        if (priceMax !== undefined) queryParams.append('priceMax', priceMax.toString());
        if (condition) queryParams.append('condition', condition);
        if (priceType) queryParams.append('priceType', priceType);
        if (sort) queryParams.append('sort', sort);
        if (order) queryParams.append('order', order);
        if (search) queryParams.append('search', search);

        const url = `/announcements${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;

        const { data } = await api.get(url);

        return data;
    }

    async getById(idOrSlug: number | string): Promise<Announcement> {
        const key = String(idOrSlug).trim();
        return (await api.get(`/announcements/${key}`)).data
    }

    async getMy(status?: AnnouncementStatus): Promise<PaginatedResponse<AnnouncementListItem>> {
        const queryParams = new URLSearchParams();
        queryParams.append('page', '1');
        queryParams.append('limit', '100');
        if (status) queryParams.append('status', status);
        const { data } = await api.get(`/announcements/my?${queryParams.toString()}`);
        return data;
    }
}

export const announcementService = new AnnouncementService()