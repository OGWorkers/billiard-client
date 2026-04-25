
export type StatsResponse = {
    users: number;
    clubs: number;
    tournaments: number; 
}

export type AdminStatsResponse = {
    users: UsersStats;
    clubs: ClubsStats; 
    tournaments: TournamentsStats; 
    announcments: AnnouncmentsStats;
}

type UsersStats = {
    total: number;
    individual: number;
    juridical: number;
};

type ClubsStats = {
    total: number;
    active: number;
    inactive: number;
};

type TournamentsStats = {
    total: number;
    upcoming: number;
    ongoing: number;
    finished: number;
};

type AnnouncmentsStats = {
    total: number;
    active: number;
    inactive: number;
};
