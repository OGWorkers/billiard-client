
"use client";

import { useState } from "react";
import Input from "@/components/InputComponent";
import PrimaryButton from "@/components/PrimaryButton";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import { userService } from "@/services/userService";

// TODO: Улучшить, т.к. это реализация для тестов
export default function LoginPage() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    const [error, setError] = useState("");

    const { setUser } = useAuth();
    const router = useRouter();

    const handleLogin = async () => {
        try {
            setError("");

            const user = await userService.login({
                email,
                password,
            });

            setUser(user);

            router.push("/profile");
        } catch (e: any) {
            setError(e.message);
        }
    };

    return (
        <div className="wh100 flex flex1 col g-4 center">
            <Input
                type="email"
                placeholder="Email"
                value={email}
                onChange={setEmail}
            />

            <Input
                type="password"
                placeholder="Пароль"
                value={password}
                onChange={setPassword}
            />

            {error && <div style={{ color: "red" }}>{error}</div>}

            <PrimaryButton text="Войти" onClick={handleLogin} />
        </div>
    );
}