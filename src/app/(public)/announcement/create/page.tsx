"use client";

import AnnouncementCreatePageComponent from "@/components/announcement/AnnouncementCreatePageComponent";
import { useRequireOrganizerAccess } from "@/hooks/useRequireOrganizerAccess";
import AuthRequiredState from "@/components/feedback/AuthRequiredState";

export default function AnnouncementCreatePage() {
  const { initialized, isAuthorized, hasAccess } = useRequireOrganizerAccess();

  if (!isAuthorized) {
    return <AuthRequiredState initialized={initialized} />;
  }

  if (!hasAccess) {
    return null;
  }

  return <AnnouncementCreatePageComponent />;
}
