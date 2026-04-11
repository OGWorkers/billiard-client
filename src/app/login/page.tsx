
"use client";

import { useState } from "react";
import Link from "next/link";
import Input from "@/components/InputComponent";
import PrimaryButton from "@/components/PrimaryButton";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import { userService } from "@/services/userService";
import "./login.css";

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

            const user = await userService.login({ email, password, });

            setUser(user);

            router.push("/profile");
        } catch (e: any) {
            setError(e.message);
        }
    };

    return (
        <main className="auth-page">
            <div className="auth-card">
                <div className="auth-card__header">
                    <h1 className="auth-card__title">Вход</h1>
                    <p className="auth-card__subtitle">Войдите в аккаунт, чтобы открыть профиль</p>
                </div>
                <div className="auth-card__body">
                    <Input
                        type="email"
                        placeholder="Email"
                        value={email}
                        onChange={setEmail}
                        className="auth-input"
                        fieldClassName="auth-input__field"
                    />

                    <Input
                        type="password"
                        placeholder="Пароль"
                        value={password}
                        onChange={setPassword}
                        className="auth-input"
                        fieldClassName="auth-input__field"
                    />

                    {error ? (
                        <div className="auth-alert auth-alert--error" role="alert">
                            {error}
                        </div>
                    ) : null}

                    <PrimaryButton text="Войти" onClick={handleLogin} className="login-button" />
                </div>
                <p className="auth-card__footer">
                    Нет аккаунта?{" "}
                    <Link href="/register" className="auth-card__link">
                        Регистрация
                    </Link>
                </p>
            </div>
        </main>
    );
}
