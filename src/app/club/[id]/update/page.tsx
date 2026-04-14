"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import BackLink from "@/components/BackLink";
import ClubForm from "@/components/club/ClubForm";
import PrimaryButton from "@/components/button/PrimaryButton";
import ConfirmDialog from "@/components/ConfirmDialog";
import { clubService } from "@/services/clubService";
import type { Club, UpdateClubRequest } from "@/types/club";
import { useRequireAuth } from "@/hooks/useRequireAuth";
import { isUserClubManager } from "@/utils/clubManager";
import "@/app/tournaments/tournaments.css";
import "../../clubs.css";

const CLUB_LIST_PATH = "/club";

function clubToPayload(club: Club): UpdateClubRequest {
  return {
    name: club.name,
    description: club.description,
    photoUrl: club.photoUrl ?? "",
    country: club.country,
    city: club.city,
    address: club.address,
    latitude: club.latitude,
    longitude: club.longitude,
    tablesCount: club.tablesCount,
    contactPhone: club.contactPhone ?? "",
  };
}

export default function EditClubPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { user, initialized, isAuthorized } = useRequireAuth();
  const clubId = params.id != null ? Number(params.id) : NaN;

  const [club, setClub] = useState<Club | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const initialPayload = useMemo(
    () => (club ? clubToPayload(club) : undefined),
    [club],
  );

  useEffect(() => {
    let cancelled = false;

    async function load() {
      if (!Number.isFinite(clubId)) {
        setIsLoading(false);
        setClub(null);
        setError(null);
        return;
      }
      setIsLoading(true);
      setError(null);
      try {
        const data = await clubService.getById(clubId);
        if (cancelled) return;
        setClub(data);
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Ошибка загрузки");
          setClub(null);
        }
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }

    void load();
    return () => {
      cancelled = true;
    };
  }, [clubId]);

  useEffect(() => {
    if (isLoading || !club) return;
    if (!initialized) return;
    if (!user) {
      router.replace("/login");
      return;
    }
    if (!isUserClubManager(club, user.id)) {
      router.replace(`${CLUB_LIST_PATH}/${clubId}`);
    }
  }, [isLoading, club, user, router, clubId]);

  const handleSubmit = useCallback(
    async (payload: UpdateClubRequest) => {
      setSaveError(null);
      setDeleteError(null);
      try {
        await clubService.update(clubId, payload);
        router.push(`${CLUB_LIST_PATH}/${clubId}`);
      } catch (err) {
        setSaveError(err instanceof Error ? err.message : "Не удалось сохранить");
      }
    },
    [clubId, router],
  );

  const handleDeleteClub = useCallback(async () => {
    if (!Number.isFinite(clubId) || isDeleting) return;

    setDeleteError(null);
    setIsDeleting(true);
    try {
      await clubService.delete(clubId);
      setIsDeleteDialogOpen(false);
      router.push(CLUB_LIST_PATH);
    } catch (err) {
      setDeleteError(err instanceof Error ? err.message : "Не удалось удалить клуб");
    } finally {
      setIsDeleting(false);
    }
  }, [clubId, isDeleting, router]);

  if (!Number.isFinite(clubId)) {
    return (
      <main className="page-shell">
        <div className="page-shell__wrap max-w w-full">
          <p className="status-text status-text--error">Некорректный адрес.</p>
        </div>
      </main>
    );
  }

  if (!isAuthorized) {
    return (
      <main className="page-shell">
        <div className="page-shell__wrap max-w w-full">
          <p className="status-text">{initialized ? "Перенаправление…" : "Проверка авторизации…"}</p>
        </div>
      </main>
    );
  }

  return (
    <main className="page-shell">
      <div className="page-shell__wrap max-w w-full">
        <div className="club-page max-w w-full">
          <div className="club-page__top-row">
            <BackLink href={`${CLUB_LIST_PATH}/${clubId}`}>← Назад к клубу</BackLink>
          </div>
          <section className="club-form-page" aria-labelledby="club-form-edit-title">
            <h1 id="club-form-edit-title" className="tournaments-title club-form-page__title">
              Редактировать клуб
            </h1>
            {(isLoading || error || saveError || deleteError || (!isLoading && !error && !club)) && (
              <div className="club-form-page__alerts">
                {isLoading && <p className="status-text">Загрузка…</p>}
                {error && <p className="status-text status-text--error">{error}</p>}
                {saveError && <p className="status-text status-text--error">{saveError}</p>}
                {deleteError && <p className="status-text status-text--error">{deleteError}</p>}
                {!isLoading && !error && !club && (
                  <p className="status-text status-text--error">Клуб не найден.</p>
                )}
              </div>
            )}
            {club && user && isUserClubManager(club, user.id) ? (
              <div className="club-form-page__panel">
                <ClubForm
                  key={club.id}
                  initialData={initialPayload}
                  onSubmit={handleSubmit}
                  onCancel={() => router.push(`${CLUB_LIST_PATH}/${clubId}`)}
                  extraAction={
                    <PrimaryButton
                      text={isDeleting ? "Удаляем..." : "Удалить"}
                      onClick={() => setIsDeleteDialogOpen(true)}
                      disabled={isDeleting}
                    />
                  }
                  submitButtonText="Сохранить"
                  cancelButtonText="Отмена"
                />
              </div>
            ) : null}
          </section>
        </div>
      </div>
      <ConfirmDialog
        isOpen={isDeleteDialogOpen}
        title="Удалить клуб?"
        description="Клуб будет удалён без возможности восстановления."
        confirmText="Удалить"
        isConfirming={isDeleting}
        onCancel={() => setIsDeleteDialogOpen(false)}
        onConfirm={() => void handleDeleteClub()}
      />
    </main>
  );
}
