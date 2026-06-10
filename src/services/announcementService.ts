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

function appendIfDefined(q: URLSearchParams, key: string, value: string | number | undefined): void {
    if (value === undefined || value === '') return
    q.append(key, String(value))
}

function appendAnnouncementListFilters(q: URLSearchParams, params: Partial<GetAnnouncementsParams>): void {
    appendIfDefined(q, 'sellerId', params.sellerId)
    appendIfDefined(q, 'category', params.category)
    appendIfDefined(q, 'subcategory', params.subcategory)
    appendIfDefined(q, 'status', params.status)
    appendIfDefined(q, 'countryCode', params.countryCode)
    appendIfDefined(q, 'city', params.city)
    appendIfDefined(q, 'priceMin', params.priceMin)
    appendIfDefined(q, 'priceMax', params.priceMax)
    appendIfDefined(q, 'condition', params.condition)
    appendIfDefined(q, 'priceType', params.priceType)
    appendIfDefined(q, 'sort', params.sort)
    appendIfDefined(q, 'order', params.order)
    appendIfDefined(q, 'search', params.search)
    appendIfDefined(q, 'studentSkillLevel', params.studentSkillLevel)
    appendIfDefined(q, 'cueCut', params.cueCut)
    appendIfDefined(q, 'accessoryType', params.accessoryType)
    appendIfDefined(q, 'furnitureKind', params.furnitureKind)
    appendIfDefined(q, 'experience', params.experience)
    appendIfDefined(q, 'qualification', params.qualification)
    appendIfDefined(q, 'ballDiameter', params.ballDiameter)
    appendIfDefined(q, 'ballMaterial', params.ballMaterial)
    appendIfDefined(q, 'ballNumbering', params.ballNumbering)
    appendIfDefined(q, 'cueBallColor', params.cueBallColor)
    appendIfDefined(q, 'tableManufacturer', params.tableManufacturer)
    appendIfDefined(q, 'tableSize', params.tableSize)
    appendIfDefined(q, 'tableMaterial', params.tableMaterial)
    appendIfDefined(q, 'tableSlabThickness', params.tableSlabThickness)
    appendIfDefined(q, 'tableFurnitureType', params.tableFurnitureType)
    appendIfDefined(q, 'cueMaterial', params.cueMaterial)
    appendIfDefined(q, 'cueComposition', params.cueComposition)
    appendIfDefined(q, 'cueManufacturer', params.cueManufacturer)
}

class AnnouncementService {
    async create(requestData: CreateAnnouncementRequest): Promise<Announcement> {
        const { data } = await api.post('/announcements', requestData)
        return data
    }

    async update(id: number, requestData: UpdateAnnouncementRequest): Promise<Announcement> {
        const { data } = await api.patch(`/announcements/${id}`, requestData)
        return data
    }

    async delete(id: number): Promise<void> {
        await api.delete(`/announcements/${id}`)
    }

    async toggleStatus(id: number, status: AnnouncementStatus): Promise<void> {
        await api.patch(`/announcements/${id}/status`, { status })
    }

    async getAll(params: GetAnnouncementsParams): Promise<PaginatedResponse<AnnouncementListItem>> {
        const queryParams = new URLSearchParams()
        queryParams.append('page', params.page.toString())
        queryParams.append('limit', params.limit.toString())
        appendAnnouncementListFilters(queryParams, params)

        const url = `/announcements${queryParams.toString() ? `?${queryParams.toString()}` : ''}`
        const { data } = await api.get(url)
        return data
    }

    async getById(idOrSlug: number | string): Promise<Announcement> {
        const key = String(idOrSlug).trim()
        return (await api.get(`/announcements/${key}`)).data
    }

    /** Batch-выборка карточек по id (GET /announcements?ids=1,2,3). */
    async getByIds(ids: number[]): Promise<AnnouncementListItem[]> {
        const unique = [...new Set(ids.filter((id) => Number.isFinite(id) && id > 0))]
        if (unique.length === 0) return []

        const queryParams = new URLSearchParams()
        queryParams.set('ids', unique.join(','))
        queryParams.set('page', '1')
        queryParams.set('limit', String(Math.min(unique.length, 200)))

        const { data } = await api.get<PaginatedResponse<AnnouncementListItem>>(
            `/announcements?${queryParams.toString()}`,
        )
        return data.data ?? []
    }

    /** Те же query, что у GET /announcements (пагинация и фильтры). */
    async getMy(
        params?: Partial<GetAnnouncementsParams> & { status?: AnnouncementStatus },
    ): Promise<PaginatedResponse<AnnouncementListItem>> {
        const merged: Partial<GetAnnouncementsParams> & { status?: AnnouncementStatus } = {
            page: params?.page ?? 1,
            limit: params?.limit ?? 100,
            ...params,
        }
        const queryParams = new URLSearchParams()
        queryParams.append('page', String(merged.page))
        queryParams.append('limit', String(merged.limit))
        appendAnnouncementListFilters(queryParams, merged)
        const { data } = await api.get(`/announcements/my?${queryParams.toString()}`)
        return data
    }
}

export const announcementService = new AnnouncementService()
