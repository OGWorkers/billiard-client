"use client";

import PrimaryButton from "@/components/PrimaryButton";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";

// TODO: Улучшить, т.к. это реализация для тестов
export default function ProfilePage() {
    const { user, logout } = useAuth();
    const router = useRouter();

    const goToLogin = () => {
        router.push("/login");
    };

    if (!user) {
        return (
            <div className="wh100 flex flex1 col g-4 center">
                <PrimaryButton text="Войдите в аккаунт" onClick={goToLogin} />
            </div>
        );
    }

    return (
        <div className="wh100 flex flex1 col g-4 center">
            <h2>Профиль</h2>

            <div>
                <div>{user.firstName} {user.lastName}</div>
                <div>{user.email}</div>
                <div>{user.city}</div>
                <div>Rating: {user.rating}</div>
            </div>

            <PrimaryButton text="Выйти" onClick={logout} />
        </div>
    );
}