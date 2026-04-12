
"use client";

import { useState } from "react";
import Link from "next/link";
import Input from "@/components/InputComponent";
import PrimaryButton from "@/components/button/PrimaryButton";
import { useRouter } from "next/navigation";
import "./login.css";
import { useAuth } from "@/store/authStore";
import { tokenService } from "@/lib/tokenService";

// TODO: Улучшить, т.к. это реализация для тестов
export default function LoginPage() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");

    const router = useRouter();

    const login = useAuth((s) => s.login);
    const user = useAuth((s) => s.user);

    const handleLogin = async () => {
        try {
            setError("");

            console.log("QQQ | " + tokenService.get());
            await login(email, password);

            console.log("QQQ | " + tokenService.get());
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
