"use client";

import { useEffect, useState } from "react";
import { siteContactService } from "@/services/siteContactService";
import {
  DEFAULT_SITE_CONTACT_SETTINGS,
  type SiteContactSettings,
} from "@/types/siteContact";

export function useSiteContactInfo() {
  const [settings, setSettings] = useState<SiteContactSettings>(DEFAULT_SITE_CONTACT_SETTINGS);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    async function load() {
      setLoading(true);
      setError(null);
      try {
        const data = await siteContactService.getPublic();
        if (!active) return;
        setSettings(data);
      } catch {
        if (!active) return;
        setError("Не удалось загрузить контактную информацию.");
      } finally {
        if (active) setLoading(false);
      }
    }

    void load();
    return () => {
      active = false;
    };
  }, []);

  return { settings, loading, error };
}
