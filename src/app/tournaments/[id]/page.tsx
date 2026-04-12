"use client";

import "../tournaments.css";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useParams, useSearchParams } from "next/navigation";
import BackLink from "@/components/BackLink";
import PrimaryButton from "@/components/button/PrimaryButton";
import { tournamentService } from "@/services/tournamentsService";
import { userService } from "@/services/userService";
import { buildSingleEliminationBracket } from "@/services/singleElimination";
import TournamentBracket from "@/components/tournament/TournamentBracket";
import DataTable, { type TableColumn } from "@/components/list/DataTable";
import type { User } from "@/types/user";
import type { Tournament } from "@/types/tournament";
import { tournamentStatusLabel } from "@/utils/tournamentStatus";

const PARTICIPANTS_COLUMNS: TableColumn<User>[] = [
  {
    key: "name",
    header: "Фамилия и имя",
    render: (u) => [u.lastName, u.firstName].filter(Boolean).join(" "),
  },
];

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
  const [users, setUsers] = useState<User[] | undefined>(undefined);
  const [usersError, setUsersError] = useState<string | null>(null);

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
    if (parsedId === null || !tournament) {
      return;
    }

    let cancelled = false;
    setUsers(undefined);
    setUsersError(null);

    void (async () => {
      try {
        const list = await userService.getAll();
        if (!cancelled) {
          setUsers(list);
        }
      } catch (e) {
        if (!cancelled) {
          setUsersError(e instanceof Error ? e.message : "Не удалось загрузить пользователей");
          setUsers([]);
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [parsedId, tournament]);

  const bracketModel = useMemo(() => {
    if (!tournament || users === undefined) {
      return null;
    }
    return buildSingleEliminationBracket(tournament.id, users);
  }, [tournament, users]);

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
      { label: "Статус", value: tournamentStatusLabel(tournament.status) },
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
          <p className="tournament-details__muted">Получаем данные турнира.</p>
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
            Не удалось загрузить турнир с id {parsedId}. Проверьте ссылку или вернитесь к списку.
          </p>
        </div>
      </main>
    );
  }

  const descriptionText = tournament.description.trim();
  const hasDescription = descriptionText.length > 0;

  return (
    <main className="page-shell">
      <div className="page-shell__wrap max-w w-full">
        {backToList}

        <div className="tournament-details__page-head">
          <div className="tournament-details__title-row">
            <div className="tournament-details__title-block">
              <h1 className="tournaments-title tournament-details__page-title">{tournament.title}</h1>
              <p className="tournament-details__muted tournament-details__start-date">
                {formatDateTime(tournament.startDate)}
              </p>
            </div>
            <PrimaryButton text="Редактировать" />
          </div>
        </div>

        <div className="tournament-details__stack">
          {activeTab === "info" ? (
            <>
              <div className="tournament-details__cards-row" role="presentation">
                <section
                  className="card tournament-details__panel tournament-details__card-block tournament-details__card-block--sections"
                  aria-labelledby="tournament-sections-heading"
                >
                  <h2 id="tournament-sections-heading" className="tournament-details__card-heading">
                    Разделы
                  </h2>
                  <nav className="tournament-details__nav" aria-labelledby="tournament-sections-heading">
                    <PrimaryButton
                      text="Инфо"
                      className="tournament-details__nav-btn tournament-details__nav-btn--active"
                      onClick={() => setActiveTab("info")}
                    />
                    <PrimaryButton
                      text="Сетка"
                      className="tournament-details__nav-btn"
                      onClick={() => setActiveTab("bracket")}
                    />
                  </nav>
                </section>

                <section
                  className="card tournament-details__panel tournament-details__card-block tournament-details__card-block--info"
                  aria-label="Сведения о турнире"
                >
                  <h2 className="tournament-details__card-heading">Сведения</h2>
                  <div className="tournament-details__grid">
                    {infoFields.map((field) => (
                      <article key={field.label} className="tournament-details__item">
                        <span className="tournament-details__item-label">{field.label}</span>
                        <span className="tournament-details__item-value">{field.value}</span>
                      </article>
                    ))}
                  </div>
                </section>

                <section
                  className="card tournament-details__panel tournament-details__card-block tournament-details__card-block--participants"
                  aria-labelledby="tournament-participants-heading"
                >
                  <h2 id="tournament-participants-heading" className="tournament-details__card-heading">
                    Участники
                  </h2>
                  {users === undefined ? (
                    <p className="tournament-details__muted">Загрузка…</p>
                  ) : usersError ? (
                    <p className="tournament-details__muted">{usersError}</p>
                  ) : (
                    <div className="tournament-details__participants-scroll">
                      <DataTable<User>
                        columns={PARTICIPANTS_COLUMNS}
                        rows={users}
                        getRowKey={(u) => u.id}
                        tableClassName="tournament-details__users-table"
                      />
                    </div>
                  )}
                </section>
              </div>

              <section className="card tournament-details__panel" aria-labelledby="tournament-description-heading">
                <h2 id="tournament-description-heading" className="tournament-details__card-heading">
                  Описание
                </h2>
                {hasDescription ? (
                  <p className="tournament-details__description-body">{descriptionText}</p>
                ) : (
                  <p className="tournament-details__muted">Описания здесь нет.</p>
                )}
              </section>
            </>
          ) : (
            <div className="tournament-details__cards-row tournament-details__cards-row--bracket" role="presentation">
              <section
                className="card tournament-details__panel tournament-details__card-block tournament-details__card-block--sections"
                aria-labelledby="tournament-sections-heading-bracket"
              >
                <h2 id="tournament-sections-heading-bracket" className="tournament-details__card-heading">
                  Разделы
                </h2>
                <nav className="tournament-details__nav" aria-labelledby="tournament-sections-heading-bracket">
                  <PrimaryButton
                    text="Инфо"
                    className="tournament-details__nav-btn"
                    onClick={() => setActiveTab("info")}
                  />
                  <PrimaryButton
                    text="Сетка"
                    className="tournament-details__nav-btn tournament-details__nav-btn--active"
                    onClick={() => setActiveTab("bracket")}
                  />
                </nav>
              </section>
              <section className="card tournament-details__panel tournament-details__bracket tournament-details__card-block tournament-details__card-block--bracket">
                {users === undefined ? (
                  <p className="tournament-details__muted">Загружаем список игроков…</p>
                ) : usersError ? (
                  <p className="tournament-details__muted">{usersError}</p>
                ) : bracketModel === null ? (
                  <p className="tournament-details__muted">Нет игроков в базе — сетку построить нельзя.</p>
                ) : (
                  <TournamentBracket bracket={bracketModel} users={users} />
                )}
              </section>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
