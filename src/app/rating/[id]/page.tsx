"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import PlayerProfileView from "@/components/PlayerProfileView";
import { userService } from "@/services/userService";
import type { User } from "@/types/user";
import "../rating.css";

export default function PlayerPage() {
  const params = useParams<{ id: string }>();
  const profileId = params.id != null ? Number(params.id) : NaN;

  const [player, setPlayer] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      if (!Number.isFinite(profileId)) {
        setIsLoading(false);
        setPlayer(null);
        setError(null);
        return;
      }

      setIsLoading(true);
      setError(null);

      try {
        const data = await userService.getAll();
        if (cancelled) return;

        const sorted = [...data].sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0));
        const found = sorted.find((u) => u.id === profileId);
        setPlayer(found ?? null);
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Ошибка загрузки");
          setPlayer(null);
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    };

    void load();

    return () => {
      cancelled = true;
    };
  }, [profileId]);

  return (
    <main className="page-shell">
      <Link href="/rating" className="club-page__back">
        ← К рейтингу
      </Link>

      {isLoading && <p className="status-text">Загрузка профиля...</p>}
      {error && <p className="status-text status-text--error">{error}</p>}
      {!isLoading && !error && !player && (
        <p className="status-text status-text--error">Игрок не найден.</p>
      )}

      {player && <PlayerProfileView player={player} />}
    </main>
  );
}
