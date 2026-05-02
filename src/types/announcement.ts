
export type AnnouncementStatus = 'active' | 'inactive'
export type PriceType = 'fixed' | 'negotiable' | 'hourly'
export type AnnouncementSortField = 'createdAt' | 'price'
export type SortOrder = 'asc' | 'desc'
export type AnnouncementCategoryType = 'equipment' | 'service'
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
    slug: string
    title: string
    description: string
    price: number
    priceType: PriceType
    currency: string
    category: AnnouncementCategory
    subcategory: AnnouncementCategory['subcategory']
    status: AnnouncementStatus
    countryCode: string
    city: string
    previewImage: string | null
    condition: 'new' | 'used'
    createdAt: Date
    updatedAt: Date
}

export type AnnouncementSellerDTO = {
    id: number
    firstName: string
    lastName: string
    photoUrl: string | null
}

export type AnnouncementCharacteristics = {
    experience?: string
    qualification?: string
    actionType?: string
    ballDiameter?: string
    ballMaterial?: string
    ballNumbering?: string
    cueBallColor?: string
    cueBallDiameter?: string
    tableManufacturer?: string
    tableSize?: string
    tableMaterial?: string
    tableSlabThickness?: string
    furnitureType?: string
    cueView?: string
    cueTrimming?: string
    cueMaterial?: string
    cueComposition?: string
    cueManufacturer?: string
    accessoryType?: string
}

export interface Announcement extends AnnouncementListItem {
    images: string[]
    seller: AnnouncementSellerDTO
    phone: string
    whatsAppPhone?: string
    characteristics?: AnnouncementCharacteristics
}

export interface GetAnnouncementsParams {
    page: number
    limit: number

    // Фильтры — опциональны
    category?: AnnouncementCategoryType
    subcategory?: string
    status?: AnnouncementStatus
    city?: string
    priceMin?: number
    priceMax?: number
    condition?: Announcement['condition']
    search?: string
    priceType?: PriceType

    // Сортировка
    sort?: AnnouncementSortField
    order?: SortOrder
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
    currency?: string
    category: AnnouncementCategoryType
    subcategory: string
    countryCode: string;
    city: string
    phone: string
    whatsAppPhone?: string
    condition: 'new' | 'used'
    images: string[]
    characteristics?: AnnouncementCharacteristics
}

export type UpdateAnnouncementRequest = Partial<CreateAnnouncementRequest>