"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import AppBreadcrumbs from "@/components/layout/AppBreadcrumbs";
import "@/styles/layout/AppSectionBand.css";
import ClubForm, { type ClubFormSubmitMeta } from "@/components/club/ClubForm";
import { clubService } from "@/services/clubService";
import type { CreateClubRequest } from "@/types/club";
import { useRequireAuth } from "@/hooks/useRequireAuth";
import { useUserAuth } from "@/hooks/useUserAuth";
import { authService } from "@/services/authService";
import AuthRequiredState from "@/components/feedback/AuthRequiredState";
import { Building2 } from "lucide-react";
import { useToast } from "@/components/toast/ToastProvider";
import { getUserErrorMessage } from "@/utils/userError";
import "@/app/(public)/tournaments/tournaments.css";
import "../clubs.css";

const CLUB_LIST_PATH = "/club";

export default function CreateClubPage() {
  const router = useRouter();
  const { user, isAuthorized, initialized } = useRequireAuth();
  const { setUser } = useUserAuth();
  const [saveError, setSaveError] = useState<string | null>(null);
  const { showToast } = useToast();

  useEffect(() => {
    if (!initialized) return;
    if (user?.type === "physical") {
      router.replace(CLUB_LIST_PATH);
    }
  }, [initialized, router, user?.type]);

  const handleSubmit = useCallback(
    async (payload: CreateClubRequest, meta?: ClubFormSubmitMeta) => {
      setSaveError(null);
      try {
        const club = await clubService.create(payload);
        try {
          const freshUser = await authService.me();
          setUser(freshUser);
        } catch {
          /* список клубов в профиле обновится после следующего запроса /users/me */
        }

        const branches = meta?.initialBranches ?? [];
        if (club?.id && branches.length > 0) {
          try {
            for (const b of branches) {
              await clubService.createBranch(club.id, b);
            }
          } catch (branchErr) {
            showToast({
              variant: "warning",
              title: "Клуб создан",
              message: getUserErrorMessage(
                branchErr,
                "Клуб создан; филиалы не удалось сохранить — добавьте их позже в карточке клуба.",
              ),
            });
            router.push(CLUB_LIST_PATH);
            return;
          }
        }

        showToast({
          variant: "success",
          title: "Клуб создан",
          message: "Данные сохранены; клуб появится у вас в профиле среди управляемых площадок.",
        });
        router.push(CLUB_LIST_PATH);
      } catch (err) {
        const message = getUserErrorMessage(
          err,
          "Не удалось создать клуб. Проверьте поля формы и попробуйте снова.",
        );
        setSaveError(message);
        showToast({
          variant: "error",
          title: "Не удалось создать клуб",
          message,
        });
      }
    },
    [router, setUser, showToast],
  );

  if (!isAuthorized) {
    return <AuthRequiredState initialized={initialized} />;
  }

  if (user?.type === "physical") {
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
                  Укажите название, описание и данные главного филиала (страна, город, адрес, телефон). При необходимости
                  добавьте дополнительные филиалы — они будут созданы сразу после сохранения клуба.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="club-form-fresh-page__content">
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
              submitButtonText="Создать клуб"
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
        </section>
      </div>
    </main>
  );
}
