


export type User = {
    id: number;

    type: "juridical" | "physical";
    firstName: string;
    lastName: string;
    middleName?: string;

    photoUrl?: string;

    email: string;
    phone: string;
    clubs: ManagedClub[];

    gender: string;
    country: string;
    city: string;

    rating: number;
    wins: number;
    matches: number;
    winsProcent: number;

    birthDate: string;
    createdAt: string;
    updatedAt: string;

    ratings: UserRating[];
};

type UserRating = {
    category: string;

    firstPlaces: number;
    secondPlaces: number;
    thirdPlaces: number;

    rating: number;
    rank: number;

    matchesPlayed: number;
    losses: number;
    wins: number;
    winsProcent: number;
}


export type RegisterRequest = {
    firstName: string;
    lastName: string;
    middleName?: string;

    birthDate?: string;
    userType: "physical";
    organizationName?: string;
    businessIdNumber?: string;
    individualIdNumber?: string;

    email: string;
    phone: string;

    gender: string;
    city: string;
    countryCode: string;

    password: string;
};

export type RegisterJuridicalRequest = {
    firstName: string;
    lastName: string;
    middleName: string;

    userType: "juridical";
    organizationName: string;
    businessIdNumber?: string;
    individualIdNumber?: string;

    email: string;
    phone: string;

    city: string;
    countryCode: string;
};

export type UserUpdateRequest = {
    firstName: string;
    lastName: string;
    middleName?: string;

    photoUrl?: string;

    birthDate?: string;

    email: string;
    phone: string;

    gender: string;
    country: string;
    city: string;
};

export type LoginRequest = {
    email: string;
    password: string;
};

export type ChangePasswordRequest = {
    oldPassword: string;
    newPassword: string;
};

export type LoginResponse = {
    accessToken: string;
    refreshToken: string;
    user: User;
};

export type ClubManagerResponse = {
    id: number;
    firstName: string;
    lastName: string;
    photoUrl: string;
}

export type ManagedClub = {
    id: number;
    name: string;
    photoUrl?: string;
}

