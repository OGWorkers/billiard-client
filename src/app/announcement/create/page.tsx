"use client";

import { Megaphone } from "lucide-react";
import AppSectionBandFresh from "@/components/layout/AppSectionBandFresh";
import "../announcement.css";

export default function AnnouncementCreatePage() {
  return (
    <main className="page-shell">
      <div className="page-shell__wrap max-w w-full">
        <AppSectionBandFresh
          greenTitle="Лента платформы"
          title="Создать объявление"
          type="announcement"
          icon={Megaphone}
          filters={false}
          manager={true}
        />

        <section className="announcement-page">
          <div className="announcement-card card-surface">
            <h2 className="announcement-card__title">Создание объявления</h2>
            <p className="announcement-card__text">
              Форма создания объявления будет добавлена следующим шагом.
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
