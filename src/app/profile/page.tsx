"use client";

import PlayerProfileView from "@/components/PlayerProfileView";
import PrimaryButton from "@/components/PrimaryButton";
import { useAuth } from "@/context/AuthContext";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import "../rating/rating.css";

export default function ProfilePage() {
  const { user, logout } = useAuth();
  const router = useRouter();

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user !== undefined) {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (!loading && !user) {
      router.push("/login");
    }
  }, [loading, user, router]);

  if (loading) {
    return <div className="page-shell">Загрузка...</div>;
  }

  if (!user) return null;

  return (
    <main className="page-shell profile-page">
      <PlayerProfileView player={user} />
      <div className="profile-page__actions">
        <PrimaryButton text="Выйти" onClick={logout} />
      </div>
    </main>
  );
}
