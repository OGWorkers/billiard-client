"use client";

/**
 * Маршрут /profile/[id] — публичный просмотр профиля игрока по числовому id.
 * Тянет данные через userService.getById; показывает загрузку / ошибку / «не найден».
 * Ссылка «назад» — см. BackLink (query `from` / `id`, legacy `club`).
 * Контент карточки — ProfileBody.
 */

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import BackLink from "@/components/BackLink";
import { userService } from "@/services/userService";
import { useAuth } from "@/store/authStore";
import type { User } from "@/types/user";
import ProfileBody from "../ProfileBody";

export default function ProfileByIdPage() {
  const params = useParams();
  const authUser = useAuth((s) => s.user);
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

  return (
    <main className="page-shell">
      <div className="page-shell__wrap max-w w-full">
        {!player ? <BackLink /> : null}

        {isLoading && <p className="profile-page__status">Загрузка профиля...</p>}
        {error && <p className="profile-page__status profile-page__status--error">{error}</p>}
        {!isLoading && !error && !player && (
          <p className="profile-page__status profile-page__status--error">Игрок не найден.</p>
        )}
        {player && (
          <ProfileBody
            player={player}
            profileTopLeading={<BackLink />}
            showEditProfileButton={Boolean(authUser && authUser.id === player.id)}
          />
        )}
      </div>
    </main>
  );
}
