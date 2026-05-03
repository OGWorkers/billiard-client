"use client";

import AuthRequiredState from "@/components/feedback/AuthRequiredState";
import { useMyProfilePage } from "@/hooks/useMyProfilePage";
import ProfileBody from "./ProfileBody";
import { ProfilePageSkeleton } from "./ProfilePageSkeleton";
import "./profile.css";

const MY_PROFILE_BODY_OPTIONS = { showEditProfileButton: true } as const;

export default function ProfilePage() {
  const view = useMyProfilePage();

  if (view.kind === "loading") {
    return (
      <main className="page-shell">
        <div className="page-shell__wrap max-w w-full">
          <ProfilePageSkeleton />
        </div>
      </main>
    );
  }

  if (view.kind === "session_required") {
    return <AuthRequiredState initialized />;
  }

  return (
    <main className="page-shell profile-page">
      <div className="page-shell__wrap max-w w-full">
        <ProfileBody player={view.user} {...MY_PROFILE_BODY_OPTIONS} />
      </div>
    </main>
  );
}
