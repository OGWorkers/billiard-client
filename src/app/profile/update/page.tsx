"use client";

import { useMemo, useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import AppBreadcrumbs from "@/components/AppBreadcrumbs";
import ProfileEditorForm from "@/components/profile/ProfileEditorForm";
import { useRequireAuth } from "@/hooks/useRequireAuth";
import AuthRequiredState from "@/components/AuthRequiredState";
import { userService } from "@/services/userService";
import { useAuth } from "@/store/authStore";
import type { UserUpdateRequest } from "@/types/user";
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
  const [saveError, setSaveError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false); 

  // Лог при загрузке данных пользователя из хука
  useEffect(() => {
    if (initialized && user) {
    }
  }, [user, initialized]);

  const initialData = useMemo<UserUpdateRequest>(
    () => {
      const data = {
        firstName: user?.firstName ?? "",
        lastName: user?.lastName ?? "",
        middleName: user?.middleName ?? "",
        birthDate: toInputDate(user?.birthDate),
        email: user?.email ?? "",
        phone: user?.phone ?? "",
        gender: user?.gender ?? "",
        country: user?.country ?? "",
        city: user?.city ?? "",
        // @ts-ignore - если в типе User еще нет photoUrl, игнорим ошибку для отладки
        photoUrl: user?.photoUrl ?? "", 
      };
      return data;
    },
    [user],
  );

  const breadcrumbsItems = [
    { label: "Главная", href: "/" },
    { label: "Профиль", href: "/profile" },
    { label: "Редактирование профиля" },
  ];

  const handleSave = async (payload: UserUpdateRequest) => {

    setStatus(null);
    setSaveError(null);
    setIsSubmitting(true); 

    try {
      const updatedUser = await userService.updateMe(payload);
      
      useAuth.setState({ user: updatedUser });
      setStatus("Профиль успешно сохранён.");

      setTimeout(() => {
        router.push("/profile");
      }, 1000);

    } catch (err: any) {
      

      const message = err.response?.data?.error || err.response?.data?.message || err.message || "Ошибка сервера";
      setSaveError(message);
    } finally {
      setIsSubmitting(false); 
    }
  };

  if (!isAuthorized) {
    return <AuthRequiredState initialized={initialized} />;
  }

  return (
    <main className="page-shell profile-update-page">
      <div className="page-shell__wrap max-w w-full">
        <AppBreadcrumbs items={breadcrumbsItems} />

        <section className="profile-update-page__card">
          <h1 className="profile-update-page__title">Редактирование профиля</h1>

          <ProfileEditorForm
            initialData={initialData}
            formKey={user?.id ?? "guest"}
            submitText={isSubmitting ? "Сохранение..." : "Сохранить"}
            onSubmit={handleSave}
            externalError={saveError}
            showCancelButton
            onCancel={() => router.push("/profile")}
            submitButtonClassName="profile-update-page__btn"
          />

          {status && <p className="success-message" style={{ color: 'green', marginTop: '10px' }}>{status}</p>}
        </section>
      </div>
    </main>
  );
}