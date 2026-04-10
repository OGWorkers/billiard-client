"use client";

import "../tournaments.css";
import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { tournamentService } from "@/services/tournamentsService";
import type { Tournament } from "@/types/tournament";

type TournamentTab = "info" | "bracket";

type InfoField = {
  label: string;
  value: string | number | null;
};

function formatDateTime(iso: string): string {
  return new Intl.DateTimeFormat("ru-RU", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(iso));
}

export default function TournamentDetailsPage() {
  const params = useParams<{ id: string }>();
  const [activeTab, setActiveTab] = useState<TournamentTab>("info");
  const [tournament, setTournament] = useState<Tournament | null | undefined>(undefined);
  const [loadError, setLoadError] = useState<string | null>(null);

  const parsedId = useMemo(() => {
    const n = Number(params?.id);
    if (!Number.isInteger(n) || n <= 0) {
      return null;
    }
    return n;
  }, [params?.id]);

  const loadTournament = useCallback(async () => {
    if (parsedId === null) {
      setTournament(null);
      setLoadError(null);
      return;
    }

    setTournament(undefined);
    setLoadError(null);

    try {
      const data = await tournamentService.getById(parsedId);
      setTournament(data);
    } catch (e) {
      setLoadError(e instanceof Error ? e.message : "Ошибка загрузки");
      setTournament(null);
    }
  }, [parsedId]);

  useEffect(() => {
    void loadTournament();
  }, [loadTournament]);

  const infoFields = useMemo<InfoField[]>(() => {
    if (!tournament) {
      return [];
    }

    const club = tournament.club;

    return [
      { label: "Клуб", value: club?.name ?? "—" },
      { label: "Страна", value: club?.country ?? "—" },
      { label: "Город", value: club?.city ?? "—" },
      { label: "Адрес", value: club?.address ?? "—" },
      { label: "Количество столов", value: club?.tablesCount ?? "—" },
      {
        label: "Менеджеры",
        value:
          tournament.managers?.map((m) => `${m.firstName} ${m.lastName}`.trim()).join(", ") || "Не указаны",
      },
      { label: "Создан", value: formatDateTime(tournament.createdAt) },
    ];
  }, [tournament]);

  if (parsedId === null) {
    return (
      <main className="tournaments-page">
        <section className="card tournament-details-card">
          <h1 className="tournaments-title">Некорректный адрес</h1>
          <p className="tournament-details__muted">Укажите числовой идентификатор турнира в URL.</p>
          <Link href="/tournaments" className="tournament-details__back-link">
            К списку турниров
          </Link>
        </section>
      </main>
    );
  }

  if (tournament === undefined) {
    return (
      <main className="tournaments-page">
        <section className="card tournament-details-card">
          <h1 className="tournaments-title">Загрузка…</h1>
          <p className="tournament-details__muted">Получаем данные турнира с сервера.</p>
          <Link href="/tournaments" className="tournament-details__back-link">
            К списку турниров
          </Link>
        </section>
      </main>
    );
  }

  if (loadError) {
    return (
      <main className="tournaments-page">
        <section className="card tournament-details-card">
          <h1 className="tournaments-title">Ошибка</h1>
          <p className="tournament-details__muted">{loadError}</p>
          <div className="tournaments-card__actions" style={{ marginTop: "var(--space-sm)" }}>
            <button type="button" className="tournament-details__back-link" onClick={() => void loadTournament()}>
              Повторить
            </button>
            <Link href="/tournaments" className="tournament-details__back-link">
              К списку турниров
            </Link>
          </div>
        </section>
      </main>
    );
  }

  if (!tournament) {
    return (
      <main className="tournaments-page">
        <section className="card tournament-details-card">
          <h1 className="tournaments-title">Турнир не найден</h1>
          <p className="tournament-details__muted">
            Сервер не вернул турнир с id {parsedId}. Проверьте ссылку или вернитесь к списку.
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
