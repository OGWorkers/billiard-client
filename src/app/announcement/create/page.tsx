"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import AnnouncementCreatePageComponent from "@/components/announcement/AnnouncementCreatePageComponent";
import { useRequireAuth } from "@/hooks/useRequireAuth";
import AuthRequiredState from "@/components/feedback/AuthRequiredState";

export default function AnnouncementCreatePage() {
  const router = useRouter();
  const { user, initialized, isAuthorized } = useRequireAuth();

  useEffect(() => {
    if (!initialized) return;
    if (user?.type === "physical") {
      router.replace("/announcement");
    }
  }, [initialized, router, user?.type]);

  if (!isAuthorized) {
    return <AuthRequiredState initialized={initialized} />;
  }

  if (user?.type === "physical") {
    return null;
  }

  return <AnnouncementCreatePageComponent />;
}
