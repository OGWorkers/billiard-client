"use client";

import "../tournaments.css";
import { useEffect, useMemo, useState } from "react";
import { useParams, useSearchParams } from "next/navigation";

import BackLink from "@/components/BackLink";
import PrimaryButton from "@/components/button/PrimaryButton";
import DataTable, { type TableColumn } from "@/components/list/DataTable";
import TournamentBracket from "@/components/tournament/TournamentBracket";

import { buildSingleEliminationBracket } from "@/services/singleElimination";

import { useTournament } from "@/hooks/useTournament";
import { useTournamentPlayers } from "@/hooks/useTournamentPlayers";

import { buildTournamentInfo } from "@/utils/tournamentDetails";
import { formatDateTime } from "@/utils/formatDate";

import type { TournamentPlayer, UpdateTournamentRequest } from "@/types/tournament";
import { tournamentService } from "@/services/tournamentsService";
import { Club } from "@/types/club";
import { clubService } from "@/services/clubService";
import { useAuth } from "@/store/authStore";
import TournamentFormModal from "@/components/form/TournamentFormModal";

const PARTICIPANTS_COLUMNS: TableColumn<TournamentPlayer>[] = [
  {
    key: "name",
    header: "Фамилия и имя",
    render: (u) => [u.lastName, u.firstName].filter(Boolean).join(" "),
  },
];

export type TournamentTab = "info" | "bracket" | "players";

export default function TournamentDetailsPage() {
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<TournamentTab>("info");
  const [clubs, setClubs] = useState<Club[]>([]);
  const user = useAuth((s) => s.user);

  const params = useParams<{ id: string }>();
  const searchParams = useSearchParams();
  const parsedId = useMemo(() => {
    const n = Number(params?.id);
    return Number.isInteger(n) && n > 0 ? n : null;
  }, [params?.id]);

  const { tournament, setTournament, error: loadError, reload } = useTournament(parsedId);

  const {
    players,
    loading: playersLoading,
    error: playersError,
  } = useTournamentPlayers(tournament);

  async function loadData() {
    const clubsData = await clubService.getAll(user?.id);
    setClubs(clubsData);
  }

  useEffect(() => {
    void loadData();
  }, []);

  useEffect(() => {
    const tab = searchParams.get("tab");
    if (tab === "bracket") {
      setActiveTab("bracket");
    }
  }, [searchParams]);

  const bracketModel = useMemo(() => {
    if (!tournament || players.length === 0) return null;
    return buildSingleEliminationBracket(tournament.id, players);
  }, [tournament, players]);

  const infoFields = useMemo(() => {
    return tournament ? buildTournamentInfo(tournament) : [];
  }, [tournament]);

  async function handleUpdateTournament(payload: UpdateTournamentRequest) {
    if (!tournament) return;
    await tournamentService.update(tournament.id, payload);
    setTournament(await tournamentService.getById(tournament.id));
  }

  const handleRegisterTournament = async () => {
    if (!tournament) return;
    await tournamentService.registerUser(tournament.id);
    setTournament(await tournamentService.getById(tournament.id));
  };

  const backToList = <BackLink />;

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
            <PrimaryButton text="Повторить" onClick={() => reload()} />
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
            {user ? (
              <PrimaryButton text="Зарегистрироваться" onClick={handleRegisterTournament} />
            ) : null}
            {user ? (
              <PrimaryButton text="Редактировать" onClick={() => setIsEditModalOpen(true)} />
            ) : null}
          </div>
        </div>

        <div className="tournament-details__stack">
          {activeTab === "info" ? (
            <>
              <div className="tournament-details__cards-row" role="presentation">

                <section className="card tournament-details__panel tournament-details__card-block tournament-details__card-block--sections">
                  <h2 className="tournament-details__card-heading">Разделы</h2>
                  <nav className="tournament-details__nav">
                    <PrimaryButton text="Инфо" className="tournament-details__nav-btn tournament-details__nav-btn--active" onClick={() => setActiveTab("info")} />
                    <PrimaryButton text="Сетка" className="tournament-details__nav-btn" onClick={() => setActiveTab("bracket")} />
                    <PrimaryButton text="Участники" className="tournament-details__nav-btn" onClick={() => setActiveTab("players")} />
                  </nav>
                </section>

                <section className="card tournament-details__panel tournament-details__card-block tournament-details__card-block--info">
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

                <section className="card tournament-details__panel tournament-details__card-block tournament-details__card-block--participants">
                  <h2 className="tournament-details__card-heading">Участники</h2>

                  {playersLoading ? (
                    <p className="tournament-details__muted">Загрузка…</p>
                  ) : playersError ? (
                    <p className="tournament-details__muted">{playersError}</p>
                  ) : (
                    <div className="tournament-details__participants-scroll">
                      <DataTable
                        columns={PARTICIPANTS_COLUMNS}
                        rows={players}
                        getRowKey={(u) => u.id}
                        tableClassName="tournament-details__players-table"
                      />
                    </div>
                  )}
                </section>

              </div>

              <section className="card tournament-details__panel">
                <h2 className="tournament-details__card-heading">Описание</h2>
                {hasDescription ? (
                  <p className="tournament-details__description-body">{descriptionText}</p>
                ) : (
                  <p className="tournament-details__muted">Описания здесь нет.</p>
                )}
              </section>
            </>
          ) : (
            <div className="tournament-details__cards-row tournament-details__cards-row--bracket">

              <section className="card tournament-details__panel tournament-details__card-block tournament-details__card-block--sections">
                <h2 className="tournament-details__card-heading">Разделы</h2>
                <nav className="tournament-details__nav">
                  <PrimaryButton text="Инфо" className="tournament-details__nav-btn" onClick={() => setActiveTab("info")} />
                  <PrimaryButton text="Сетка" className={`tournament-details__nav-btn${activeTab==="bracket"?" tournament-details__nav-btn--active":""}`} onClick={()=>setActiveTab("bracket")} />
                  <PrimaryButton text="Участники" className={`tournament-details__nav-btn${activeTab==="players"?" tournament-details__nav-btn--active":""}`} onClick={()=>setActiveTab("players")} />
                </nav>
              </section>

              <section className="card tournament-details__panel tournament-details__bracket tournament-details__card-block tournament-details__card-block--bracket">
                {activeTab === "players" ? (
                  playersLoading || playersError ? (
                    <p className="tournament-details__muted">
                      {playersError || "Загрузка…"}
                    </p>
                  ) : (
                    <div className="tournament-details__participants-scroll">
                      <DataTable
                        columns={PARTICIPANTS_COLUMNS}
                        rows={players}
                        getRowKey={(u) => u.id}
                        tableClassName="tournament-details__players-table"
                      />
                    </div>
                  )
                ) : playersLoading ? (
                  <p className="tournament-details__muted">Загружаем список игроков…</p>
                ) : playersError ? (
                  <p className="tournament-details__muted">{playersError}</p>
                ) : players.length === 0 ? (
                  <p className="tournament-details__muted">Список участников пуст</p>
                ) : bracketModel === null ? (
                  <p className="tournament-details__muted">Нет игроков — сетку нельзя построить.</p>
                ) : (
                  <TournamentBracket bracket={bracketModel} players={players} />
                )}
              </section>

            </div>
          )}
        </div>
      </div>
      <TournamentFormModal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        onSubmit={handleUpdateTournament}
        clubs={clubs}
        initialValues={{
          title: tournament.title,
          description: tournament.description,
          clubId: tournament.club.id,
        }}
        titleText="Редактировать турнир"
        submitText="Сохранить изменения"
      />
    </main>
  );
}