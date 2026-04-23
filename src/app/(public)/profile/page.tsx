"use client";

/**
 * Маршрут /profile — «мой профиль» для авторизованного пользователя.
 * Ждёт данные из AuthContext; без входа редирект на /login.
 * Рендерит общую вёрстку профиля через ProfileBody.
 */

import ProfileBody from "./ProfileBody";
import { useRequireAuth } from "@/hooks/useRequireAuth";
import LoadingSkeleton from "@/components/feedback/LoadingSkeleton";
import "./profile.css";

function ProfilePageSkeleton() {
  return (
    <section className="player-profile player-profile--skeleton" aria-hidden>
      <div className="profile-header-block__content player-profile__skeleton-header">
        <div className="player-profile__skeleton-avatar" />
        <div className="player-profile__skeleton-main">
          <LoadingSkeleton lines={2} />
          <LoadingSkeleton lines={2} />
        </div>
      </div>

      <div className="player-profile__tabs">
        <div className="player-profile__skeleton-tabs">
          <span className="player-profile__skeleton-tab" />
          <span className="player-profile__skeleton-tab" />
        </div>
      </div>

      <div className="player-profile__layout">
        <div className="player-profile__tournaments-col">
          <div className="player-profile__skeleton-card">
            <LoadingSkeleton lines={7} />
          </div>
        </div>
        <div className="player-profile__summary-col">
          <div className="player-profile__skeleton-card">
            <LoadingSkeleton lines={6} />
          </div>
          <div className="player-profile__skeleton-card">
            <LoadingSkeleton lines={5} />
          </div>
        </div>
      </div>
    </section>
  );
}

export default function ProfilePage() {
  const { user, initialized, isAuthorized } = useRequireAuth();

  if (!initialized) {
    return (
      <main className="page-shell">
        <div className="page-shell__wrap max-w w-full">
          <ProfilePageSkeleton />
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
