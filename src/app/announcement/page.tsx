"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Megaphone } from "lucide-react";
import AppSectionBandFresh from "@/components/layout/AppSectionBandFresh";
import "./announcement.css";

type AnnouncementItem = {
  id: number;
  title: string;
  description: string;
};

const announcementSeed: AnnouncementItem[] = [
  { id: 1, title: "Новый сезон", description: "Старт нового сезона и расписание обновлений." },
  { id: 2, title: "Регламент турниров", description: "Изменены правила регистрации на открытые турниры." },
];

export default function AnnouncementPage() {
  const [searchQuery, setSearchQuery] = useState("");

  const filtered = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return announcementSeed;
    return announcementSeed.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q),
    );
  }, [searchQuery]);

  return (
    <main className="page-shell">
      <div className="page-shell__wrap max-w w-full">
        <AppSectionBandFresh
          greenTitle="Лента платформы"
          title="Объявления"
          type="announcement"
          icon={Megaphone}
          filters={false}
          tournamentsCount={announcementSeed.length}
          manager={true}
          searchValue={searchQuery}
          onSearchChange={setSearchQuery}
        />

        <section className="announcement-page">
          {filtered.length === 0 ? (
            <p className="announcement-page__empty">Объявления не найдены.</p>
          ) : (
            <div className="announcement-page__list">
              {filtered.map((item) => (
                <Link key={item.id} href={`/announcement/${item.id}`} className="announcement-card card-surface">
                  <h3 className="announcement-card__title">{item.title}</h3>
                  <p className="announcement-card__text">{item.description}</p>
                </Link>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
