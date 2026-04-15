"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import AppBreadcrumbs from "@/components/AppBreadcrumbs";
import ProfileEditorForm from "@/components/profile/ProfileEditorForm";
import { useRequireAuth } from "@/hooks/useRequireAuth";
import AuthRequiredState from "@/components/AuthRequiredState";
import type { RegisterRequest } from "@/types/user";
import "../profile.css";
import "./profile-update.css";

function toInputDate(value?: string): string {
  if (!value) return "";
  const isoPart = value.match(/^\d{4}-\d{2}-\d{2}/)?.[0];
  if (isoPart) return isoPart;
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return "";
  return parsed.toISOString().slice(0, 10);
}

export default function ProfileUpdatePage() {
  const router = useRouter();
  const { user, initialized, isAuthorized } = useRequireAuth();
  const [status, setStatus] = useState<string | null>(null);

  const initialData = useMemo<RegisterRequest>(
    () => ({
    firstName: user?.firstName ?? "",
    lastName: user?.lastName ?? "",
    middleName: user?.middleName ?? "",
    birthDate: toInputDate(user?.birthDate),
    email: user?.email ?? "",
    phone: user?.phone ?? "",
    gender: user?.gender ?? "",
    city: user?.city ?? "",
    password: "",
    }),
    [user],
  );

  const breadcrumbsItems = [
    { label: "Главная", href: "/" },
    { label: "Профиль", href: "/profile" },
    { label: "Редактирование профиля" },
  ];

  const handleSaveStub = () => {
    setStatus("Сохранение профиля пока не подключено к бэкенду.");
  };

  if (!isAuthorized) {
    return <AuthRequiredState initialized={initialized} />;
  }

  return (
    <main className="page-shell profile-update-page">
      <div className="page-shell__wrap max-w w-full">
        <AppBreadcrumbs
          items={breadcrumbsItems}
          ariaLabel="Навигация по редактированию профиля"
          className="profile-update-page__breadcrumbs"
        />

        <section className="profile-update-page__card" aria-labelledby="profile-update-title">
          <h1 id="profile-update-title" className="profile-update-page__title">
            Редактирование профиля
          </h1>

          <ProfileEditorForm
            initialData={initialData}
            formKey={user?.id ?? "guest"}
            submitText="Сохранить"
            onSubmit={handleSaveStub}
            showCancelButton
            cancelText="Отмена"
            onCancel={() => router.push("/profile")}
            submitButtonClassName="profile-update-page__btn"
          />

          {status ? (
            <p className="profile-page__status profile-update-page__status" role="status">
              {status}
            </p>
          ) : null}
        </section>
      </div>
    </main>
  );
}
