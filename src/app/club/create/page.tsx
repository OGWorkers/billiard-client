"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import BackLink from "@/components/BackLink";
import ClubForm from "@/components/club/ClubForm";
import { clubService } from "@/services/clubService";
import type { CreateClubRequest } from "@/types/club";
import { useAuth } from "@/store/authStore";
import "@/app/tournaments/tournaments.css";
import "../clubs.css";

const CLUB_LIST_PATH = "/club";

export default function CreateClubPage() {
  const router = useRouter();
  const user = useAuth((s) => s.user);
  const [saveError, setSaveError] = useState<string | null>(null);

  useEffect(() => {
    if (!user) {
      router.replace("/login");
    }
  }, [user, router]);

  const handleSubmit = useCallback(
    async (payload: CreateClubRequest) => {
      setSaveError(null);
      try {
        const created = await clubService.create(payload);
        router.push(`${CLUB_LIST_PATH}/${created.id}`);
      } catch (err) {
        setSaveError(err instanceof Error ? err.message : "Не удалось создать клуб");
      }
    },
    [router],
  );

  if (!user) {
    return (
      <main className="page-shell">
        <div className="page-shell__wrap max-w w-full">
          <p className="status-text">Перенаправление…</p>
        </div>
      </main>
    );
  }

  return (
    <main className="page-shell">
      <div className="page-shell__wrap max-w w-full">
        <div className="club-page max-w w-full">
          <div className="club-page__top-row">
            <BackLink href={CLUB_LIST_PATH}>← К списку клубов</BackLink>
          </div>
          <section className="club-form-page" aria-labelledby="club-form-create-title">
            <h1 id="club-form-create-title" className="tournaments-title club-form-page__title">
              Создать клуб
            </h1>
            {saveError ? (
              <div className="club-form-page__alerts">
                <p className="status-text status-text--error">{saveError}</p>
              </div>
            ) : null}
            <div className="club-form-page__panel">
              <ClubForm
                onSubmit={handleSubmit}
                onCancel={() => router.push(CLUB_LIST_PATH)}
                submitButtonText="Создать клуб"
                cancelButtonText="Отмена"
              />
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
