
export type AnnouncementStatus = 'active' | 'inactive'
export type PriceType = 'fixed' | 'negotiable' | 'hourly'
export type AnnouncementSortField = 'createdAt' | 'price'
export type SortOrder = 'asc' | 'desc'

/** В запросах списка и в теле create/update: equipment | coach | master (не service). */
export type AnnouncementApiCategory = 'equipment' | 'coach' | 'master'

export type AnnouncementCategory =
    | { category: 'equipment'; subcategory: EquipmentSubcategory }
    | { category: 'service'; subcategory: ServiceSubcategory }

export type EquipmentSubcategory =
    | 'cues'
    | 'tables'
    | 'balls'
    | 'chalk'
    | 'cases'
    | 'gloves'
    | 'accessories'
    | 'furniture'
export type ServiceSubcategory = 'coach' | 'master'

export type StudentSkillLevel = 'beginner' | 'intermediate' | 'advanced' | 'professional'

export type AnnouncementListItem = {
    id: number
    slug: string
    title: string
    description: string
    price: number
    priceType: PriceType
    currency: string
    /** Ответ API: equipment | coach | master (или объект категории — нормализуем на клиенте). */
    category: AnnouncementApiCategory | AnnouncementCategory | string
    subcategory: AnnouncementCategory['subcategory'] | string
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
    /** Только coach */
    studentSkillLevel?: StudentSkillLevel | string
    /** Только ответ API: coach | master */
    serviceRole?: string
    ballDiameter?: string
    ballMaterial?: string
    ballNumbering?: string
    cueBallColor?: string
    tableManufacturer?: string
    tableSize?: string
    tableMaterial?: string
    tableSlabThickness?: string
    /** Обивка/отделка стола (subcategory tables) */
    tableFurnitureType?: string
    /** subcategory furniture */
    furnitureKind?: string
    cueCut?: string
    cueMaterial?: string
    cueComposition?: string
    cueManufacturer?: string
    /** subcategory accessories */
    accessoryType?: string
}

export interface Announcement extends AnnouncementListItem {
    images: string[]
    seller: AnnouncementSellerDTO
    phone: string
    whatsAppPhone?: string
    characteristics?: AnnouncementCharacteristics | null
}

export interface GetAnnouncementsParams {
    page: number
    limit: number
    sellerId?: number
    category?: AnnouncementApiCategory
    subcategory?: string
    status?: AnnouncementStatus
    countryCode?: string
    city?: string
    priceMin?: number
    priceMax?: number
    condition?: Announcement['condition']
    search?: string
    priceType?: PriceType
    sort?: AnnouncementSortField
    order?: SortOrder
    studentSkillLevel?: string
    cueCut?: string
    accessoryType?: string
    furnitureKind?: string
    experience?: string
    qualification?: string
    ballDiameter?: string
    ballMaterial?: string
    ballNumbering?: string
    cueBallColor?: string
    tableManufacturer?: string
    tableSize?: string
    tableMaterial?: string
    tableSlabThickness?: string
    tableFurnitureType?: string
    cueMaterial?: string
    cueComposition?: string
    cueManufacturer?: string
}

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
    category: AnnouncementApiCategory
    /** Только для category === equipment */
    subcategory?: string
    countryCode: string
    city: string
    phone: string
    whatsAppPhone?: string
    /** Для equipment обязательно new | used; для coach/master можно не слать */
    condition?: 'new' | 'used'
    images: string[]
    /** Корень: бэкенд может разложить в ballMaterial / tableMaterial / cueMaterial */
    material?: string
    characteristics?: AnnouncementCharacteristics
}

export type UpdateAnnouncementRequest = Partial<CreateAnnouncementRequest>
