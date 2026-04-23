"use client";

import { useParams } from "next/navigation";
import { Megaphone } from "lucide-react";
import AppSectionBandFresh from "@/components/layout/AppSectionBandFresh";
import "../../announcement.css";

export default function AnnouncementUpdatePage() {
  const params = useParams<{ id: string }>();
  const id = params.id ?? "";

  return (
    <main className="page-shell">
      <div className="page-shell__wrap max-w w-full">
        <AppSectionBandFresh
          greenTitle="Лента платформы"
          title={`Редактировать объявление #${id}`}
          type="announcement"
          icon={Megaphone}
          filters={false}
          manager={true}
        />

        <section className="announcement-page">
          <div className="announcement-card card-surface">
            <h2 className="announcement-card__title">Редактирование объявления #{id}</h2>
            <p className="announcement-card__text">
              Форма редактирования объявления будет добавлена следующим шагом.
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
