"use client";

import StatisticCard from "@/components/admin/cards/StatisticCard";
import { adminService } from "@/services/admin/adminService";
import { AdminStatsResponse } from "@/types/stats";
import { useState, useEffect } from "react";

function isUnauthorized(error: unknown): boolean {
  return (error as { response?: { status?: number } })?.response?.status === 401;
}

export default function BaseStatisticSection() {
  const [stats, setStats] = useState<AdminStatsResponse | null>(null);

  useEffect(() => {
    const loadStats = async () => {
      try {
        const data = await adminService.getAdminStats();
        setStats(data);
      } catch (error) {
        if (isUnauthorized(error)) return;
        console.error("Ошибка при загрузке статистики:", error);
      }
    };
    loadStats();
  }, []);

  return (
    <section className="dashboard-stats-wrapper">
      <StatisticCard
        title="Пользователи"
        total={stats?.users.total || 0}
        items={[
          { label: "Физ. лица", value: stats?.users.individual || 0 },
          { label: "Юр. лица", value: stats?.users.juridical || 0 },
        ]}
      />

      <StatisticCard
        title="Клубы"
        total={stats?.clubs.total || 0}
        items={[
          {
            label: "Активных",
            value: stats?.clubs.active || 0,
            accent: "success",
          },
          {
            label: "Неактивных",
            value: stats?.clubs.inactive || 0,
            accent: "muted",
          },
        ]}
      />

      <StatisticCard
        title="Объявления"
        total={stats?.announcments.total || 0}
        items={[
          {
            label: "Активных",
            value: stats?.announcments.active || 0,
            accent: "success",
          },
          {
            label: "Неактивных",
            value: stats?.announcments.inactive || 0,
            accent: "muted",
          },
        ]}
      />

      <StatisticCard
        title="Турниры"
        total={stats?.tournaments.total || 0}
        items={[
          {
            label: "Предстоят",
            value: stats?.tournaments.upcoming || 0,
            accent: "upcoming",
          },
          {
            label: "В процессе",
            value: stats?.tournaments.ongoing || 0,
            accent: "ongoing",
          },
          {
            label: "Завершены",
            value: stats?.tournaments.finished || 0,
            accent: "finished",
          },
        ]}
      />
    </section>
  );
}
