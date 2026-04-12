"use client";

import "../tournaments.css";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useParams, useSearchParams } from "next/navigation";
import BackLink from "@/components/BackLink";
import PrimaryButton from "@/components/PrimaryButton";
import { tournamentService } from "@/services/tournamentsService";
import { userService } from "@/services/userService";
import { buildSingleEliminationBracket } from "@/services/singleElimination";
import { SINGLE_ELIMINATION_MAX_PARTICIPANTS } from "@/types/bracket";
import TournamentBracket from "@/components/TournamentBracket";
import type { User } from "@/types/user";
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
  const searchParams = useSearchParams();
  const [activeTab, setActiveTab] = useState<TournamentTab>("info");
  const [tournament, setTournament] = useState<Tournament | null | undefined>(undefined);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [bracketPlayers, setBracketPlayers] = useState<User[] | undefined>(undefined);
  const [bracketPlayersError, setBracketPlayersError] = useState<string | null>(null);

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

  useEffect(() => {
    const tab = searchParams.get("tab");
    if (tab === "bracket") {
      setActiveTab("bracket");
    }
  }, [searchParams]);

  useEffect(() => {
    if (activeTab !== "bracket" || parsedId === null) {
      return;
    }

    let cancelled = false;
    setBracketPlayers(undefined);
    setBracketPlayersError(null);

    void (async () => {
      try {
        const players = await userService.getAll();
        if (!cancelled) {
          setBracketPlayers(players);
        }
      } catch (e) {
        if (!cancelled) {
          setBracketPlayersError(e instanceof Error ? e.message : "Не удалось загрузить игроков");
          setBracketPlayers([]);
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [activeTab, parsedId]);

  const bracketModel = useMemo(() => {
    if (!tournament || bracketPlayers === undefined) {
      return null;
    }
    return buildSingleEliminationBracket(tournament.id, bracketPlayers);
  }, [tournament, bracketPlayers]);

  const infoFields = useMemo<InfoField[]>(() => {
    if (!tournament) {
      return [];
    }

    const club = tournament.club;

    return [
      { label: "Клуб", value: club?.name ?? "—" },
      { label: "Место проведения", value: club ? `${club.country}, ${club.city}` : "—" },
      { label: "Количество участников", value: tournament.participantsCount ?? "—" },
      {
        label: "Организатор",
        value: tournament.club?.name ?? "—"
      },
      { label: "Начало", value: formatDateTime(tournament.startDate) },
      { label: "Статус", value: tournament.status ?? "—" },
    ];
  }, [tournament]);

  const backToList = <BackLink href="/tournaments">← К списку турниров</BackLink>;

  if (parsedId === null) {
    return (
      <main className="tournaments-page tournament-details-page">
        {backToList}
        <div className="tournament-details__state">
          <h1 className="tournaments-title">Некорректный адрес</h1>
          <p className="tournament-details__muted">Укажите числовой идентификатор турнира в URL.</p>
        </div>
      </main>
    );
  }

  if (tournament === undefined) {
    return (
      <main className="tournaments-page tournament-details-page">
        {backToList}
        <div className="tournament-details__state">
          <h1 className="tournaments-title">Загрузка…</h1>
          <p className="tournament-details__muted">Получаем данные турнира с сервера.</p>
        </div>
      </main>
    );
  }

  if (loadError) {
    return (
      <main className="tournaments-page tournament-details-page">
        {backToList}
        <div className="tournament-details__state">
          <h1 className="tournaments-title">Ошибка</h1>
          <p className="tournament-details__muted">{loadError}</p>
          <div className="tournament-details__state-actions">
            <PrimaryButton text="Повторить" onClick={() => void loadTournament()} />
          </div>
        </div>
      </main>
    );
  }

  if (!tournament) {
    return (
      <main className="tournaments-page tournament-details-page">
        {backToList}
        <div className="tournament-details__state">
          <h1 className="tournaments-title">Турнир не найден</h1>
          <p className="tournament-details__muted">
            Сервер не вернул турнир с id {parsedId}. Проверьте ссылку или вернитесь к списку.
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="page-shell">
      <div className="page-shell__wrap max-w w-full">
        {backToList}

        <header className="tournament-details__hero">
          <h1 className="tournaments-title">{tournament.title}</h1>
          <p className="tournament-details__muted tournament-details__lead">{tournament.description}</p>
        </header>

        <div className="tournament-details__layout">
          <nav className="tournament-details__nav" aria-label="Раздел турнира">
            <PrimaryButton
              text="Инфо"
              className={[
                "tournament-details__nav-btn",
                activeTab === "info" ? "tournament-details__nav-btn--active" : "",
              ]
                .filter(Boolean)
                .join(" ")}
              onClick={() => setActiveTab("info")}
            />
            <PrimaryButton
              text="Сетка"
              className={[
                "tournament-details__nav-btn",
                activeTab === "bracket" ? "tournament-details__nav-btn--active" : "",
              ]
                .filter(Boolean)
                .join(" ")}
              onClick={() => setActiveTab("bracket")}
            />
          </nav>

          <div className="tournament-details__main">
            {activeTab === "info" ? (
              <section className="card tournament-details__panel" aria-labelledby="tournament-info-heading">
                <h2 id="tournament-info-heading" className="tournament-details__panel-title">
                  Сведения
                </h2>
                <div className="tournament-details__grid">
                  {infoFields.map((field) => (
                    <article key={field.label} className="tournament-details__item">
                      <span className="tournament-details__item-label">{field.label}</span>
                      <span className="tournament-details__item-value">{field.value}</span>
                    </article>
                  ))}
                </div>
              </section>
            ) : (
              <section
                className="card tournament-details__panel tournament-details__bracket"
                aria-labelledby="tournament-bracket-heading"
              >
                <h2 id="tournament-bracket-heading" className="tournament-details__panel-title">
                  Турнирная сетка
                </h2>
                <p className="tournament-details__muted tournament-details__panel-intro">
                  Олимпийская сетка (single elimination): число колонок и матчей подстраивается под состав (до{" "}
                  {SINGLE_ELIMINATION_MAX_PARTICIPANTS} участников в сетке). Жеребьёвка стабильна для этого турнира; ввод
                  результатов и правка сетки — позже.
                </p>
                {bracketPlayers === undefined ? (
                  <p className="tournament-details__muted">Загружаем список игроков…</p>
                ) : bracketPlayersError ? (
                  <p className="tournament-details__muted">{bracketPlayersError}</p>
                ) : bracketModel === null ? (
                  <p className="tournament-details__muted">Нет игроков в базе — сетку построить нельзя.</p>
                ) : (
                  <TournamentBracket bracket={bracketModel} users={bracketPlayers} />
                )}
              </section>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
