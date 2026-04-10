"use client";

import "../tournaments.css";
import { useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import type { Tournament } from "@/types/tournament";

type TournamentTab = "info" | "bracket";

type InfoField = {
  label: string;
  value: string | number | null;
};

export default function TournamentDetailsPage() {
  const params = useParams<{ id: string }>();
  const [activeTab, setActiveTab] = useState<TournamentTab>("info");

  const tournament = useMemo<Tournament | null>(() => {
    const parsedId = Number(params?.id);
    if (!Number.isInteger(parsedId) || parsedId <= 0) {
      return null;
    }

    return null;
  }, [params?.id]);

  const infoFields = useMemo<InfoField[]>(() => {
    if (!tournament) {
      return [];
    }

    return [
      { label: "ID турнира", value: tournament.id },
      { label: "Создан", value: tournament.createdAt },
      { label: "Обновлен", value: tournament.updatedAt },
      { label: "Адрес", value: tournament.address },
      { label: "Широта", value: tournament.latitude },
      { label: "Долгота", value: tournament.longitude },
      { label: "Количество столов", value: tournament.tablesCount },
      { label: "Контактный телефон", value: tournament.contactPhone },
      { label: "Менеджеры", value: tournament.managers?.map((manager) => `${manager.firstName} ${manager.lastName}`).join(", ") || "Не указан" },
      { label: "Фото URL", value: tournament.photoUrl || "Не указан" },
    ];
  }, [tournament]);

  if (!tournament) {
    return (
      <main className="tournaments-page">
        <section className="card tournament-details-card">
          <h1 className="tournaments-title">Турнир не найден</h1>
          <p className="tournament-details__muted">
            Проверьте корректность ссылки или вернитесь к общему списку турниров.
          </p>
          <Link href="/tournaments" className="tournament-details__back-link">
            К списку турниров
          </Link>
        </section>
      </main>
    );
  }

  return (
    <main className="tournaments-page">
      <section className="card tournament-details-card">
        <div className="tournament-details__header">
          <div className="tournament-details__header-main">
            <h1 className="tournaments-title">{tournament.title}</h1>
            <p className="tournament-details__muted">{tournament.description}</p>
          </div>
          <Link href="/tournaments" className="tournament-details__back-link">
            К списку турниров
          </Link>
        </div>

        <div className="tournament-details__tabs">
          <button
            type="button"
            className={`tournament-details__tab ${activeTab === "info" ? "tournament-details__tab--active" : ""}`}
            onClick={() => setActiveTab("info")}
          >
            Инфо
          </button>
          <button
            type="button"
            className={`tournament-details__tab ${activeTab === "bracket" ? "tournament-details__tab--active" : ""}`}
            onClick={() => setActiveTab("bracket")}
          >
            Сетка
          </button>
        </div>

        {activeTab === "info" ? (
          <div className="tournament-details__grid">
            {infoFields.map((field) => (
              <article key={field.label} className="tournament-details__item">
                <span className="tournament-details__item-label">{field.label}</span>
                <span className="tournament-details__item-value">{field.value}</span>
              </article>
            ))}
          </div>
        ) : (
          <section className="tournament-details__bracket">
            <h2 className="tournament-details__section-title">Турнирная сетка</h2>
            <p className="tournament-details__muted">
              Серверный контракт пока не содержит поля сетки. Раздел оставлен как подготовка под будущие данные.
            </p>
            <div className="tournament-details__grid">
              <article className="tournament-details__item">
                <span className="tournament-details__item-label">Статус раздела</span>
                <span className="tournament-details__item-value">Ожидание API для сетки</span>
              </article>
              <article className="tournament-details__item">
                <span className="tournament-details__item-label">Турнир</span>
                <span className="tournament-details__item-value">{tournament.title}</span>
              </article>
            </div>
          </section>
        )}
      </section>
    </main>
  );
}
