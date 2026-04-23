"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { Megaphone } from "lucide-react";
import AppSectionBandFresh from "@/components/layout/AppSectionBandFresh";
import "../announcement.css";

export default function AnnouncementDetailPage() {
  const params = useParams<{ id: string }>();
  const id = params.id ?? "";

  return (
    <main className="page-shell">
      <div className="page-shell__wrap max-w w-full">
        <AppSectionBandFresh
          greenTitle="Лента платформы"
          title={`Объявление #${id}`}
          type="announcement"
          icon={Megaphone}
          filters={false}
          manager={true}
        />

        <section className="announcement-page">
          <article className="announcement-card card-surface">
            <h2 className="announcement-card__title">Объявление #{id}</h2>
            <p className="announcement-card__text">
              Детальная информация объявления появится после подключения API.
            </p>
            <div className="announcement-card__actions">
              <Link href={`/announcement/${id}/update`} className="announcement-card__link">
                Редактировать
              </Link>
            </div>
          </article>
        </section>
      </div>
    </main>
  );
}
