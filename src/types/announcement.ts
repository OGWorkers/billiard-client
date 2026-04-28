
import { User } from "./user";

export type AnnouncementStatus = 'active' | 'inactive'
export type PriceType = 'fixed' | 'negotiable' | 'hourly'
export type AnnouncementCategory =
    | { category: 'equipment'; subcategory: EquipmentSubcategory }
    | { category: 'service'; subcategory: ServiceSubcategory }
export type EquipmentSubcategory =
    | 'cues'          // кии
    | 'tables'        // столы
    | 'balls'         // шары
    | 'chalk'         // мел
    | 'cases'         // чехлы
    | 'gloves'        // перчатки
    | 'accessories'   // прочие аксессуары
export type ServiceSubcategory = 'coach' | 'master'

export type AnnouncementListItem = {
    id: number
    title: string
    description: string
    price: number
    priceType: PriceType
    currency: string
    category: AnnouncementCategory
    status: AnnouncementStatus
    city: string
    previewImage: string | null
    condition: 'new' | 'used'
    createdAt: Date
    updatedAt: Date
}

export interface Announcement extends AnnouncementListItem {
    images: string[]
    seller: User[]
}

export interface GetAnnouncementsParams {
    page: number
    limit: number

    // Фильтры — опциональны
    category?: AnnouncementCategory
    status?: AnnouncementStatus
    cityId?: string
    priceMin?: number
    priceMax?: number
    condition?: Announcement['condition']
    search?: string

    // Сортировка
    // sortBy?: SortField
    // sortOrder?: SortOrder
}

// Ответ с метаданными пагинации
export interface PaginatedResponse<T> {
    data: T[]
    meta: {
        total: number
        page: number
        limit: number
        totalPages: number
        hasNextPage: boolean
        hasPrevPage: boolean
    }
}

export type CreateAnnouncementRequest = {
    title: string
    description: string
    price: number
    priceType: PriceType
    category: AnnouncementCategory
    subcategory: AnnouncementCategory['subcategory']
    countryCode: string;
    city: string
    phone: string
    whatsAppPhone?: string
    condition: 'new' | 'used'
    images: string[]
}

export type UpdateAnnouncementRequest = Partial<CreateAnnouncementRequest>