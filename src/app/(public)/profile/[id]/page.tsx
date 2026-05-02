"use client";

/**
 * Маршрут /profile/[id] — публичный просмотр профиля игрока по числовому id.
 * Тянет данные через userService.getById; показывает загрузку / ошибку / «не найден».
 * Ссылка «назад» — см. BackLink (query `from` / `id`, legacy `club`).
 * Контент карточки — ProfileBody.
 */

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { userService } from "@/services/userService";
import { useUserAuth } from "@/hooks/useUserAuth";
import type { User } from "@/types/user";
import ProfileBody from "../ProfileBody";
import LoadingSkeleton from "@/components/feedback/LoadingSkeleton";
import "../profile.css";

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

export default function ProfileByIdPage() {
  const params = useParams();
  const { user: authUser } = useUserAuth();
  const profileId = params.id != null ? Number(params.id) : NaN;

  const [player, setPlayer] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      if (!Number.isFinite(profileId)) {
        setIsLoading(false);
        setPlayer(null);
        setError(null);
        return;
      }

      setIsLoading(true);
      setError(null);

      try {
        const data = await userService.getById(profileId);
        if (cancelled) return;
        setPlayer(data);
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Ошибка загрузки");
          setPlayer(null);
        }
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }

    void load();
    return () => {
      cancelled = true;
    };
  }, [profileId]);

  useEffect(() => {
    if (!Number.isFinite(profileId)) return;

    let cancelled = false;

    async function silentRefresh() {
      try {
        const data = await userService.getById(profileId);
        if (!cancelled && data) setPlayer(data);
      } catch {
        /* не мешаем просмотру при фоновом обновлении */
      }
    }

    const onVisibility = () => {
      if (document.visibilityState === "visible") void silentRefresh();
    };

    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      cancelled = true;
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [profileId]);

  return (
    <main className="page-shell">
      <div className="page-shell__wrap max-w w-full">
        {isLoading && <ProfilePageSkeleton />}
        {error && <p className="profile-page__status profile-page__status--error">{error}</p>}
        {!isLoading && !error && !player && (
          <p className="profile-page__status profile-page__status--error">Игрок не найден.</p>
        )}
        {player && (
          <ProfileBody
            player={player}
            showEditProfileButton={Boolean(authUser && authUser.id === player.id)}
          />
        )}
      </div>
    </main>
  );
}
