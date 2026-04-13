"use client";

/**
 * Маршрут /profile — «мой профиль» для авторизованного пользователя.
 * Ждёт данные из AuthContext; без входа редирект на /login.
 * Рендерит общую вёрстку профиля через ProfileBody.
 */

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import ProfileBody from "./ProfileBody";
import { useAuth } from "@/store/authStore";

export default function ProfilePage() {
  const router = useRouter();
  const user = useAuth((s) => s.user);
  const [authReady, setAuthReady] = useState(false);

  useEffect(() => {
    if (user !== undefined) setAuthReady(true);
  }, [user]);

  useEffect(() => {
    if (authReady && !user) router.push("/login");
  }, [authReady, user, router]);

  if (!authReady) return <div className="page-shell">Загрузка...</div>;
  if (!user) return null;

  return (
    <main className="page-shell profile-page">
      <div className="page-shell__wrap max-w w-full">
        <ProfileBody player={user} />
      </div>
    </main>
  );
}
