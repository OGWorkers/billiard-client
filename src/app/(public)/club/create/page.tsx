"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import AppBreadcrumbs from "@/components/layout/AppBreadcrumbs";
import "@/styles/layout/AppSectionBand.css";
import ClubForm from "@/components/club/ClubForm";
import { clubApplicationService } from "@/services/clubApplicationService";
import type { ClubApplication, CreateClubRequest } from "@/types/club";
import { useRequireOrganizerAccess } from "@/hooks/useRequireOrganizerAccess";
import AuthRequiredState from "@/components/feedback/AuthRequiredState";
import { Building2 } from "lucide-react";
import { useToast } from "@/components/toast/ToastProvider";
import { getUserErrorMessage } from "@/utils/userError";
import "@/app/(public)/tournaments/tournaments.css";
import "../clubs.css";

const CLUB_LIST_PATH = "/club";
const PROFILE_APPLICATIONS_PATH = "/profile?tab=applications";

export default function CreateClubPage() {
  const router = useRouter();
  const { isAuthorized, initialized, hasAccess } = useRequireOrganizerAccess();
  const [saveError, setSaveError] = useState<string | null>(null);
  const [pendingApplication, setPendingApplication] = useState<ClubApplication | null>(null);
  const [loadingApplication, setLoadingApplication] = useState(true);
  const { showToast } = useToast();

  useEffect(() => {
    if (!hasAccess) {
      setLoadingApplication(false);
      return;
    }
    let cancelled = false;
    void (async () => {
      try {
        const app = await clubApplicationService.getMy();
        if (!cancelled && app?.status === "pending_review") {
          setPendingApplication(app);
        }
      } catch {
        /* форма доступна при ошибке загрузки статуса */
      } finally {
        if (!cancelled) setLoadingApplication(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [hasAccess]);

  const handleSubmit = useCallback(
    async (payload: CreateClubRequest) => {
      setSaveError(null);
      try {
        await clubApplicationService.submit(payload);
        showToast({
          variant: "success",
          title: "Заявка отправлена",
          message: "Администратор проверит данные клуба. Статус — во вкладке «Мои заявки» в профиле.",
        });
        router.push(PROFILE_APPLICATIONS_PATH);
      } catch (err) {
        const message = getUserErrorMessage(
          err,
          "Не удалось отправить заявку. Проверьте поля формы и попробуйте снова.",
        );
        setSaveError(message);
        showToast({
          variant: "error",
          title: "Не удалось отправить заявку",
          message,
        });
      }
    },
    [router, showToast],
  );

  if (!isAuthorized) {
    return <AuthRequiredState initialized={initialized} />;
  }

  if (!hasAccess) {
    return null;
  }

  const breadcrumbsItems = [
    { label: "Главная", href: "/" },
    { label: "Клубы", href: CLUB_LIST_PATH },
    { label: "Создание клуба" },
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
              ariaLabel="Навигация по созданию клуба"
            />
            <div className="club-form-fresh-page__hero">
              <div className="club-form-fresh-page__hero-copy">
                <span className="app-section-band__subtitle">
                  <Building2 size={18} />
                  Новый клуб
                </span>
                <h1 className="club-form-fresh-page__title">Создать клуб</h1>
                <p className="club-form-fresh-page__lead">
                  Заполните данные клуба и главного филиала. После отправки заявка уйдёт администратору на
                  проверку — клуб появится в каталоге только после одобрения.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="club-form-fresh-page__content">
          {loadingApplication ? (
            <p className="profile-page__status">Проверяем статус заявки…</p>
          ) : pendingApplication ? (
            <div className="club-form-page__alerts">
              <div className="auth-alert auth-alert--info" role="status">
                Заявка на клуб «{pendingApplication.name}» уже на проверке. Статус — во вкладке{" "}
                <a href={PROFILE_APPLICATIONS_PATH}>«Мои заявки»</a> в профиле.
              </div>
            </div>
          ) : (
            <>
              {saveError ? (
                <div className="club-form-page__alerts">
                  <div className="auth-alert auth-alert--error" role="alert">
                    {saveError}
                  </div>
                </div>
              ) : null}
              <div className="club-form-page__panel club-form-fresh-page__panel">
                <ClubForm
                  onSubmit={handleSubmit}
                  onCancel={() => router.push(CLUB_LIST_PATH)}
                  submitButtonText="Отправить заявку"
                  cancelButtonText="Отмена"
                  showPhotoUrlField={false}
                  allowBranchesOnCreate
                  onValidationError={(message) =>
                    showToast({
                      variant: "error",
                      title: "Проверьте форму клуба",
                      message,
                    })
                  }
                />
              </div>
            </>
          )}
        </section>
      </div>
    </main>
  );
}
