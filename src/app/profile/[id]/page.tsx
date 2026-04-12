"use client";

/**
 * Маршрут /profile/[id] — публичный просмотр профиля игрока по числовому id.
 * Тянет данные через userService.getById; показывает загрузку / ошибку / «не найден».
 * Ссылка «назад»: на рейтинг, либо на клуб при открытии с ?club=<id> (переход со страницы клуба).
 * Контент карточки — ProfileBody.
 */

import { useEffect, useMemo, useState } from "react";
import { useParams, useSearchParams } from "next/navigation";
import BackLink from "@/components/BackLink";
import { userService } from "@/services/userService";
import type { User } from "@/types/user";
import ProfileBody from "../ProfileBody";

const RATING_PATH = "/rating";

export default function ProfileByIdPage() {
  const params = useParams();
  const searchParams = useSearchParams();
  const profileId = params.id != null ? Number(params.id) : NaN;

  const fromClubId = useMemo(() => {
    const raw = searchParams.get("club");
    const n = raw != null ? Number(raw) : NaN;
    return Number.isFinite(n) && n > 0 ? n : null;
  }, [searchParams]);

  const backHref = fromClubId != null ? `/club/${fromClubId}` : RATING_PATH;
  const backLabel = fromClubId != null ? "← К клубу" : "← К рейтингу";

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
        <BackLink href={backHref}>{backLabel}</BackLink>

        {isLoading && <p className="profile-page__status">Загрузка профиля...</p>}
        {error && <p className="profile-page__status profile-page__status--error">{error}</p>}
        {!isLoading && !error && !player && (
          <p className="profile-page__status profile-page__status--error">Игрок не найден.</p>
        )}
        {player && <ProfileBody player={player} />}
      </div>
    </main>
  );
}
