"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import { authFadeUpTransition, authMotionY } from "../(auth)/authMotion";
import "./login.css";
import { useAuth } from "@/store/authStore";
import { isValidEmail } from "@/utils/email";
import { ChevronRight, Eye, EyeOff, Mail, Lock, CheckCircle2 } from "lucide-react";

export default function LoginPage() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [rememberMe, setRememberMe] = useState(false);
    const [error, setError] = useState("");
    const [attemptedSubmit, setAttemptedSubmit] = useState(false);

    const router = useRouter();

    const login = useAuth((s) => s.login);

    const fieldOk = useMemo(
        () => ({
            email: isValidEmail(email),
            password: password.length > 0,
        }),
        [email, password],
    );

    const formValid = fieldOk.email && fieldOk.password;

    const handleLogin = async () => {
        setAttemptedSubmit(true);
        try {
            setError("");
            if (!formValid) {
                setError("Введите email и пароль.");
                return;
            }
            await login(email, password);
            router.push("/profile");
        } catch (e: any) {
            setError(e.message);
        }
    };

    return (
        <main className="auth-layout">
            <motion.section
                className="auth-showcase"
                initial={{ opacity: 0, y: authMotionY }}
                animate={{ opacity: 1, y: 0 }}
                transition={authFadeUpTransition(0)}
            >
                <div className="auth-showcase__overlay" />
                <motion.div
                    className="auth-showcase__content"
                    initial={{ opacity: 0, y: authMotionY }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={authFadeUpTransition(0.1)}
                >
                    <p className="auth-showcase__kicker">Официальная платформа</p>
                    <h2>
                        Экосистема <span>бильярдного</span> сообщества
                    </h2>
                    <p className="auth-showcase__desc">
                        Официальная платформа для турниров, рейтингов и клубов.
                        Войдите в аккаунт, чтобы видеть личный профиль, историю матчей и динамику рейтинга.
                    </p>
                    <p className="auth-showcase__desc">
                        Для организаторов доступны инструменты управления турнирами и быстрый доступ к заявкам.
                    </p>
                    <div className="auth-showcase__features">
                        {[
                            "Национальный рейтинг игроков",
                            "Регистрация на турниры",
                            "Каталог клубов и тренеров",
                            "Статистика и достижения",
                        ].map((item) => (
                            <div key={item} className="auth-feature">
                                <CheckCircle2 size={15} />
                                <span>{item}</span>
                            </div>
                        ))}
                    </div>
                </motion.div>
            </motion.section>

            <motion.section
                className="auth-panel"
                initial={{ opacity: 0, y: authMotionY }}
                animate={{ opacity: 1, y: 0 }}
                transition={authFadeUpTransition(0)}
            >
                <div className="auth-card">
                    <motion.div
                        className="auth-tabs"
                        initial={{ opacity: 0, y: authMotionY }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={authFadeUpTransition(0.1)}
                    >
                        <span className="auth-tab auth-tab--active">Вход</span>
                        <Link href="/register" className="auth-tab">
                            Регистрация
                        </Link>
                    </motion.div>

                    <motion.div
                        className="auth-card__header"
                        initial={{ opacity: 0, y: authMotionY }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={authFadeUpTransition(0.2)}
                    >
                        <h1 className="auth-card__title">Вход в аккаунт</h1>
                        <p className="auth-card__subtitle">Войдите, чтобы открыть профиль и турниры</p>
                    </motion.div>

                    <motion.div
                        className="auth-card__body"
                        initial={{ opacity: 0, y: authMotionY }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={authFadeUpTransition(0.3)}
                    >
                        <label className="auth-field">
                            <span>Электронная почта</span>
                            <div className="auth-input-wrap">
                                <Mail size={15} />
                                <input
                                    type="email"
                                    placeholder="Введите почту"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    className={attemptedSubmit && !fieldOk.email ? "invalid" : ""}
                                />
                            </div>
                        </label>

                        <label className="auth-field">
                            <span>Пароль</span>
                            <div className="auth-input-wrap">
                                <Lock size={15} />
                                <input
                                    type={showPassword ? "text" : "password"}
                                    placeholder="••••••••"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    className={attemptedSubmit && !fieldOk.password ? "invalid" : ""}
                                />
                                <button
                                    type="button"
                                    className="auth-input-wrap__toggle"
                                    onClick={() => setShowPassword((prev) => !prev)}
                                    aria-label={showPassword ? "Скрыть пароль" : "Показать пароль"}
                                >
                                    {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                                </button>
                            </div>
                        </label>

                        <label className="auth-check">
                            <input
                                type="checkbox"
                                checked={rememberMe}
                                onChange={(e) => setRememberMe(e.target.checked)}
                            />
                            <span>Запомнить меня на 30 дней</span>
                        </label>

                        {error ? (
                            <div className="auth-alert auth-alert--error" role="alert">
                                {error}
                            </div>
                        ) : null}

                        <button type="button" className="auth-submit" onClick={handleLogin}>
                            Войти <ChevronRight size={15} />
                        </button>
                    </motion.div>

                    <p className="auth-card__footer">
                        Нет аккаунта?{" "}
                        <Link href="/register" className="auth-card__link">
                            Регистрация
                        </Link>
                    </p>
                    <Link href="/" className="auth-back-home">
                        На главную
                    </Link>
                </div>
            </motion.section>
        </main>
    );
}
