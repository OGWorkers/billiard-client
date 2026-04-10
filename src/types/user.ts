export type LoginRequest = {
    email: string;
    password: string;
};

export type RegisterRequest = {
    firstName: string;
    lastName: string;
    middleName?: string;

    birthDate?: string;

    email: string;
    phone: string;

    gender: string;
    city: string;

    password: string;
};

export type User = {
    id: number;

    firstName: string;
    lastName: string;
    middleName?: string;

    email: string;
    phone: string;

    gender: string;
    city: string;

    rating: number;

    birthDate: string;
    createdAt: string;
    updatedAt: string;
};