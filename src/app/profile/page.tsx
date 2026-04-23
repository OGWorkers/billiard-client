"use client";

/**
 * Маршрут /profile — «мой профиль» для авторизованного пользователя.
 * Ждёт данные из AuthContext; без входа редирект на /login.
 * Рендерит общую вёрстку профиля через ProfileBody.
 */

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import ProfileBody from "./ProfileBody";
import { useAuth } from "@/store/authStore";
import LoadingSkeleton from "@/components/feedback/LoadingSkeleton";

export default function ProfilePage() {
  const router = useRouter();
  const user = useAuth((s) => s.user);
  const initialized = useAuth((s) => s.initialized);

  useEffect(() => {
    if (initialized && !user) router.push("/login");
  }, [initialized, user, router]);

  if (!initialized) {
    return (
      <main className="page-shell">
        <div className="page-shell__wrap max-w w-full">
          <LoadingSkeleton lines={4} />
        </div>
      </main>
    );
  }
  if (!user) return null;

  return (
    <main className="page-shell profile-page">
      <div className="page-shell__wrap max-w w-full">
        <ProfileBody player={user} showEditProfileButton />
      </div>
    </main>
  );
}
