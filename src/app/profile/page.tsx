"use client";

import PlayerProfileView from "@/components/PlayerProfileView";
import PrimaryButton from "@/components/PrimaryButton";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import "../rating/rating.css";

export default function ProfilePage() {
  const { user, logout } = useAuth();
  const router = useRouter();

  const goToLogin = () => {
    router.push("/login");
  };

  if (!user) {
    return (
      <div className="wh100 flex flex1 col g-4 center">
        <PrimaryButton text="Войдите в аккаунт" onClick={goToLogin} />
      </div>
    );
  }

  return (
    <main className="page-shell profile-page">
      <PlayerProfileView player={user} />

      <div className="profile-page__actions">
        <PrimaryButton text="Выйти" onClick={logout} />
      </div>
    </main>
  );
}
