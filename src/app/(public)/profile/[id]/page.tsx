"use client";

import { useParams } from "next/navigation";
import PublicProfileByIdSkeleton from "@/components/profile/PublicProfileByIdSkeleton";
import { usePublicProfileById } from "@/hooks/usePublicProfileById";
import ProfileBody from "../ProfileBody";
import "../profile.css";

export default function ProfileByIdPage() {
  const params = useParams();
  const view = usePublicProfileById(params.id);

  return (
    <main className="page-shell">
      <div className="page-shell__wrap max-w w-full">
        {view.phase === "loading" ? <PublicProfileByIdSkeleton /> : null}
        {view.phase === "invalid_route" ? (
          <p className="profile-page__status profile-page__status--error">
            Некорректная ссылка на профиль.
          </p>
        ) : null}
        {view.phase === "error" ? (
          <p className="profile-page__status profile-page__status--error">
            {view.message}
          </p>
        ) : null}
        {view.phase === "not_found" ? (
          <p className="profile-page__status profile-page__status--error">
            Игрок не найден.
          </p>
        ) : null}
        {view.phase === "ready" ? (
          <ProfileBody
            player={view.player}
            showEditProfileButton={view.showEditProfileButton}
          />
        ) : null}
      </div>
    </main>
  );
}
