"use client";

/**
 * Маршрут /profile — «мой профиль» для авторизованного пользователя.
 * Ждёт данные из AuthContext; без входа редирект на /login.
 * Рендерит общую вёрстку профиля через ProfileBody.
 */

import ProfileBody from "./ProfileBody";
import { useRequireAuth } from "@/hooks/useRequireAuth";
import LoadingSkeleton from "@/components/feedback/LoadingSkeleton";

export default function ProfilePage() {
  const { user, initialized, isAuthorized } = useRequireAuth();

  if (!initialized) {
    return (
      <main className="page-shell">
        <div className="page-shell__wrap max-w w-full">
          <LoadingSkeleton lines={4} />
        </div>
      </main>
    );
  }
  if (!isAuthorized || !user) return null;

  return (
    <main className="page-shell profile-page">
      <div className="page-shell__wrap max-w w-full">
        <ProfileBody player={user} showEditProfileButton />
      </div>
    </main>
  );
}
