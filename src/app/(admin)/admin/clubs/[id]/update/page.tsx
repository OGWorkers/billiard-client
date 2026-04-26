"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import AppBreadcrumbs from "@/components/layout/AppBreadcrumbs";
import "@/styles/layout/AppSectionBand.css";
import ClubForm from "@/components/club/ClubForm";
import PrimaryButton from "@/components/button/PrimaryButton";
import ConfirmDialog from "@/components/feedback/ConfirmDialog";
import { clubService } from "@/services/clubService";
import type { Club, UpdateClubRequest } from "@/types/club";
import { useRequireAuth } from "@/hooks/useRequireAuth";
import { isUserClubManager } from "@/utils/clubManager";
import AuthRequiredState from "@/components/feedback/AuthRequiredState";
import { useToast } from "@/components/toast/ToastProvider";
import { getUserErrorMessage } from "@/utils/userError";
import { Building2 } from "lucide-react";
import "@/app/(public)/tournaments/tournaments.css";
import "@/app/(public)/club/clubs.css";

const CLUB_LIST_PATH = "/club";

function EditClubPageSkeleton() {
  return (
    <div className="club-form-fresh-page__skeleton" aria-hidden>
      <div className="club-form-fresh-page__skeleton-breadcrumbs" />
      <div className="club-form-fresh-page__skeleton-hero">
        <div className="club-form-fresh-page__skeleton-title" />
        <div className="club-form-fresh-page__skeleton-lead" />
      </div>

      <div className="club-form-fresh-page__skeleton-panel club-form-fresh">
        <div className="club-form-fresh__grid">
          <div className="club-form-fresh__field club-form-fresh__field--full">
            <span className="club-form-fresh-page__skeleton-label" />
            <div className="club-form-fresh-page__skeleton-control" />
          </div>
          <div className="club-form-fresh__field club-form-fresh__field--full">
            <span className="club-form-fresh-page__skeleton-label" />
            <div className="club-form-fresh-page__skeleton-control club-form-fresh-page__skeleton-control--textarea" />
          </div>
          <div className="club-form-fresh__field">
            <span className="club-form-fresh-page__skeleton-label" />
            <div className="club-form-fresh-page__skeleton-control" />
          </div>
          <div className="club-form-fresh__field">
            <span className="club-form-fresh-page__skeleton-label" />
            <div className="club-form-fresh-page__skeleton-control" />
          </div>
          <div className="club-form-fresh__field club-form-fresh__field--full">
            <span className="club-form-fresh-page__skeleton-label" />
            <div className="club-form-fresh-page__skeleton-control" />
          </div>
          <div className="club-form-fresh__field">
            <span className="club-form-fresh-page__skeleton-label" />
            <div className="club-form-fresh-page__skeleton-control" />
          </div>
          <div className="club-form-fresh__field">
            <span className="club-form-fresh-page__skeleton-label" />
            <div className="club-form-fresh-page__skeleton-control" />
          </div>
          <div className="club-form-fresh__field">
            <span className="club-form-fresh-page__skeleton-label" />
            <div className="club-form-fresh-page__skeleton-control" />
          </div>
          <div className="club-form-fresh__field">
            <span className="club-form-fresh-page__skeleton-label" />
            <div className="club-form-fresh-page__skeleton-control" />
          </div>
          <div className="club-form-fresh__field club-form-fresh__field--full">
            <span className="club-form-fresh-page__skeleton-label" />
            <div className="club-form-fresh-page__skeleton-control" />
          </div>
        </div>
        <div className="club-form-fresh__actions">
          <span className="club-form-fresh-page__skeleton-button" />
          <span className="club-form-fresh-page__skeleton-button" />
        </div>
      </div>
    </div>
  );
}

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
  const { showToast } = useToast();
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
    if (user.type === "physical") {
      router.replace(`${CLUB_LIST_PATH}/${clubId}`);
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
        showToast({
          variant: "success",
          title: "Клуб обновлен",
          message: "Изменения сохранены.",
        });
        router.push(`${CLUB_LIST_PATH}/${clubId}`);
      } catch (err) {
        const message = getUserErrorMessage(
          err,
          "Не удалось сохранить изменения клуба. Проверьте поля и попробуйте снова.",
        );
        setSaveError(message);
        showToast({
          variant: "error",
          title: "Ошибка сохранения",
          message,
        });
      }
    },
    [clubId, router, showToast],
  );

  const handleDeleteClub = useCallback(async () => {
    if (!Number.isFinite(clubId) || isDeleting) return;

    setDeleteError(null);
    setIsDeleting(true);
    try {
      await clubService.delete(clubId);
      setIsDeleteDialogOpen(false);
      showToast({
        variant: "success",
        title: "Клуб удален",
        message: "Клуб успешно удален.",
      });
      router.push(CLUB_LIST_PATH);
    } catch (err) {
      const message = getUserErrorMessage(
        err,
        "Не удалось удалить клуб. Попробуйте снова позже.",
      );
      setDeleteError(message);
      showToast({
        variant: "error",
        title: "Ошибка удаления",
        message,
      });
    } finally {
      setIsDeleting(false);
    }
  }, [clubId, isDeleting, router, showToast]);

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
    return <AuthRequiredState initialized={initialized} />;
  }

  const breadcrumbsItems = [
    { label: "Главная", href: "/" },
    { label: "Клубы", href: CLUB_LIST_PATH },
    { label: club ? club.name : `#${clubId}`, href: `${CLUB_LIST_PATH}/${clubId}` },
    { label: "Редактирование" },
  ];

  return (
    <main className="page-shell club-form-fresh-page">
      <div className="page-shell__wrap max-w w-full">
        <section className="app-section-band club-form-fresh-page__band">
          <div className="app-section-band__bg" />
          <div className="app-section-band__container club-form-fresh-page__band-container">
            <AppBreadcrumbs
              items={breadcrumbsItems}
              className="club-form-fresh-page__breadcrumbs"
              ariaLabel="Навигация по редактированию клуба"
            />
            <div className="club-form-fresh-page__hero">
              <div className="club-form-fresh-page__hero-copy">
                <span className="app-section-band__subtitle">
                  <Building2 size={18} />
                  Настройки клуба
                </span>
                <h1 className="club-form-fresh-page__title">Редактировать клуб</h1>
                <p className="club-form-fresh-page__lead">
                  Обновите описание, адрес, координаты, количество столов и контакты площадки.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="club-form-fresh-page__content">
          {(isLoading || error || saveError || deleteError || (!isLoading && !error && !club)) && (
            <div className="club-form-page__alerts">
              {isLoading && <EditClubPageSkeleton />}
              {error && <div className="auth-alert auth-alert--error" role="alert">{error}</div>}
              {saveError && <div className="auth-alert auth-alert--error" role="alert">{saveError}</div>}
              {deleteError && <div className="auth-alert auth-alert--error" role="alert">{deleteError}</div>}
              {!isLoading && !error && !club && (
                <div className="auth-alert auth-alert--error" role="alert">Клуб не найден.</div>
              )}
            </div>
          )}
          {club && user && user.type !== "physical" && isUserClubManager(club, user.id) ? (
            <div className="club-form-page__panel club-form-fresh-page__panel">
              <ClubForm
                key={club.id}
                initialData={initialPayload}
                onSubmit={handleSubmit}
                onCancel={() => router.push(`${CLUB_LIST_PATH}/${clubId}`)}
                submitButtonText="Сохранить"
                cancelButtonText="Отмена"
                onValidationError={(message) =>
                  showToast({
                    variant: "error",
                    title: "Проверьте форму клуба",
                    message,
                  })
                }
              />
            </div>
          ) : null}
        </section>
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
