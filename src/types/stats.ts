
export type StatsResponse = {
    users: number;
    clubs: number;
    tournaments: number; 
}

/** GET /public stats — структура публичного API */
export type UsersStats = {
    total: number;
    individual: number;
    juridical: number;
};

export type ClubsStats = {
    total: number;
    active: number;
    inactive: number;
};

export type TournamentsStats = {
    total: number;
    upcoming: number;
    ongoing: number;
    finished: number;
};

/** Опечатка в контракте бэка (announcments) — сохраняем для совпадения с JSON */
export type AnnouncmentsStats = {
    total: number;
    active: number;
    inactive: number;
};

/** Ответ GET /api/admin/stats — только данные с бэка, без локальных заглушек */
export type AdminStatsResponse = {
    users: UsersStats;
    clubs: ClubsStats;
    tournaments: TournamentsStats;
    announcments: AnnouncmentsStats;
};
