"use client";

import "../tournaments.css";
import Image from "next/image";
import { useEffect, useMemo, useState } from "react";
import { useParams, useSearchParams } from "next/navigation";

import BackLink from "@/components/BackLink";
import PrimaryButton from "@/components/button/PrimaryButton";
import Tooltip from "@/components/tooltip/Tooltip";
import DataTable, { type TableColumn } from "@/components/list/DataTable";
import TournamentBracket from "@/components/tournament/TournamentBracket";

import { useTournament } from "@/hooks/useTournament";
import { useTournamentPlayers } from "@/hooks/useTournamentPlayers";

import { buildTournamentInfo } from "@/utils/tournamentDetails";
import { formatDateTime } from "@/utils/formatDate";
import { isUserClubManager } from "@/utils/clubManager";

import { Bracket, type TournamentPlayer } from "@/types/tournament";
import { tournamentService } from "@/services/tournamentsService";
import { useAuth } from "@/store/authStore";
import { useRouter } from "next/navigation";
import { Club } from "@/types/club";
import { clubService } from "@/services/clubService";

const PARTICIPANTS_COLUMNS: TableColumn<TournamentPlayer>[] = [
  {
    key: "name",
    header: "Фамилия и имя",
    render: (u) => [u.lastName, u.firstName].filter(Boolean).join(" "),
  },
];

export type TournamentTab = "info" | "bracket" | "players";

export default function TournamentDetailsPage() {
  const [activeTab, setActiveTab] = useState<TournamentTab>("info");
  const [club, setClub] = useState<Club | null>(null);
  const [winnerId, setWinnerId] = useState<number | null>(null);
  const user = useAuth((s) => s.user);
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const searchParams = useSearchParams();

  const [tourBracket, setTourBracket] = useState<Bracket | null>(null);

  const parsedId = useMemo(() => {
    const n = Number(params?.id);
    return Number.isInteger(n) && n > 0 ? n : null;
  }, [params?.id]);

  const {
    tournament,
    setTournament,
    error: loadError,
    reload,
  } = useTournament(parsedId);

  const {
    players,
    loading: playersLoading,
    error: playersError,
  } = useTournamentPlayers(tournament);

  useEffect(() => {
    if (!tournament?.id || tournament == undefined || tournament == null)
      return;

    async function loadBracket() {
      const bracket = await tournamentService.getBracket(tournament!!.id);
      setTourBracket(bracket);
    }

    loadBracket();
  }, [tournament?.id]);

  useEffect(() => {
    const tab = searchParams.get("tab");
    if (tab === "bracket" || tab === "players") {
      setActiveTab(tab);
      return;
    }
    setActiveTab("info");
  }, [searchParams]);

  useEffect(() => {
    async function loadClub() {
      if (!tournament?.club.id) return;
      setClub(await clubService.getById(tournament.club.id));
    }
    void loadClub();
  }, [tournament?.club.id]);

  const infoFields = useMemo(() => {
    return tournament ? buildTournamentInfo(tournament) : [];
  }, [tournament]);

  const handleRegisterTournament = async () => {
    if (!tournament) return;
    await tournamentService.registerUser(tournament.id);
    setTournament(await tournamentService.getById(tournament.id));
  };

  const handleUnRegisterTournament = async () => {
    if (!tournament) return;
    await tournamentService.unRegisterUser(tournament.id);
    setTournament(await tournamentService.getById(tournament.id));
  };

  if (parsedId === null) {
    return (
      <main className="tournaments-page tournament-details-page">
        <BackLink href="/tournaments">← К списку турниров</BackLink>
        <div className="tournament-details__state">
          <h1 className="tournaments-title">Некорректный адрес</h1>
          <p className="tournament-details__muted">
            Укажите числовой идентификатор турнира в URL.
          </p>
        </div>
      </main>
    );
  }

  if (tournament === undefined) {
    return (
      <main className="tournaments-page tournament-details-page">
        <BackLink href="/tournaments">← К списку турниров</BackLink>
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
        <BackLink href="/tournaments">← К списку турниров</BackLink>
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
        <BackLink href="/tournaments">← К списку турниров</BackLink>
        <div className="tournament-details__state">
          <h1 className="tournaments-title">Турнир не найден</h1>
          <p className="tournament-details__muted">
            Не удалось загрузить турнир.
          </p>
        </div>
      </main>
    );
  }

  const descriptionText = tournament.description.trim();
  const hasDescription = descriptionText.length > 0;

  const canEditTournament = user != null && isUserClubManager(club, user.id);
  const isUserRegistered =
    user != null && players.some((player) => player.userId === user.id);
  const canStartTournament = players.length >= 2;

  const winnerPlayer = useMemo(
    () => players.find((player) => player.userId === winnerId) ?? null,
    [players, winnerId],
  );
  const shouldShowWinnerCard = canEditTournament || winnerPlayer !== null;

  function handleTabChange(nextTab: TournamentTab) {
    if (parsedId == null) return;
    setActiveTab(nextTab);

    const nextParams = new URLSearchParams(searchParams.toString());
    if (nextTab === "info") {
      nextParams.delete("tab");
    } else {
      nextParams.set("tab", nextTab);
    }

    const query = nextParams.toString();
    const nextUrl = query
      ? `/tournaments/${parsedId}?${query}`
      : `/tournaments/${parsedId}`;
    router.replace(nextUrl, { scroll: false });
  }

  const handleStartTournament = async () => {
    if (!tournament) return;
    await tournamentService.start(tournament.id);
    setTournament(await tournamentService.getById(tournament.id));
  };

  const handleFinishTournament = async () => {
    if (!tournament) return;
    await tournamentService.finish(tournament.id);
    setTournament(await tournamentService.getById(tournament.id));
  };

  return (
    <main className="page-shell">
      <div className="page-shell__wrap max-w w-full">
        <BackLink href="/tournaments">← К списку турниров</BackLink>

        <div className="tournament-details__page-head">
          <div className="tournament-details__title-row">
            <div className="tournament-details__title-block">
              <h1 className="tournaments-title tournament-details__page-title">
                {tournament.title}
              </h1>
              <p className="tournament-details__muted tournament-details__start-date">
                {formatDateTime(tournament.startDate)}
              </p>
            </div>
            <div className="tournament-details__actions">
              {user && !isUserRegistered ? (
                <PrimaryButton
                  text="Зарегистрироваться"
                  onClick={handleRegisterTournament}
                />
              ) : null}
              {user && isUserRegistered ? (
                <PrimaryButton
                  text="Отменить участие"
                  onClick={handleUnRegisterTournament}
                />
              ) : null}
              {user ? (
                canEditTournament ? (
                  <>
                    {tournament.status === "upcoming" && (
                      <>
                        {canStartTournament ? (
                          <PrimaryButton
                            text="Начать турнир"
                            onClick={handleStartTournament}
                          />
                        ) : (
                          <Tooltip text="Нужно минимум 2 участника для начала турнира">
                            <PrimaryButton text="Начать турнир" disabled />
                          </Tooltip>
                        )}
                      </>
                    )}
                    <PrimaryButton
                      text="Редактировать"
                      onClick={() =>
                        router.push(`/tournaments/${tournament.id}/update`)
                      }
                    />
                  </>
                ) : (
                  <Tooltip text="Вы не являетесь организатором турнира">
                    <PrimaryButton text="Редактировать" disabled />
                  </Tooltip>
                )
              ) : null}
              {user && tournament.status == "ongoing" && winnerPlayer ? (
                <PrimaryButton
                  text="Закончить турнир"
                  onClick={handleFinishTournament}
                />
              ) : winnerPlayer == null ? (
                <Tooltip text="Выберите победителя">
                  <PrimaryButton
                    text="Закончить турнир"
                    onClick={handleFinishTournament}
                    disabled
                  />
                </Tooltip>
              ) : (
                <PrimaryButton
                  text="Закончить турнир"
                  onClick={handleFinishTournament}
                />
              )}
            </div>
          </div>
        </div>

        <div className="tournament-details__stack">
          {activeTab === "info" ? (
            <>
              <div
                className="tournament-details__cards-row"
                role="presentation"
              >
                <section className="card tournament-details__panel tournament-details__card-block tournament-details__card-block--sections">
                  <h2 className="tournament-details__card-heading">Разделы</h2>
                  <nav className="tournament-details__nav">
                    <PrimaryButton
                      text="Инфо"
                      className="tournament-details__nav-btn tournament-details__nav-btn--active"
                      onClick={() => handleTabChange("info")}
                    />
                    <PrimaryButton
                      text="Сетка"
                      className="tournament-details__nav-btn"
                      onClick={() => handleTabChange("bracket")}
                    />
                    <PrimaryButton
                      text="Участники"
                      className="tournament-details__nav-btn"
                      onClick={() => handleTabChange("players")}
                    />
                  </nav>
                </section>

                <section className="card tournament-details__panel tournament-details__card-block tournament-details__card-block--info">
                  <h2 className="tournament-details__card-heading">Сведения</h2>
                  <div className="tournament-details__grid">
                    {infoFields.map((field) => (
                      <article
                        key={field.label}
                        className="tournament-details__item"
                      >
                        <span className="tournament-details__item-label">
                          {field.label}
                        </span>
                        <span className="tournament-details__item-value">
                          {field.value}
                        </span>
                      </article>
                    ))}
                  </div>
                </section>

                <section className="card tournament-details__panel tournament-details__card-block tournament-details__card-block--participants">
                  <h2 className="tournament-details__card-heading">
                    Участники
                  </h2>

                  {playersLoading ? (
                    <p className="tournament-details__muted">Загрузка…</p>
                  ) : playersError ? (
                    <p className="tournament-details__muted">{playersError}</p>
                  ) : (
                    <div className="tournament-details__participants-scroll">
                      <DataTable
                        columns={PARTICIPANTS_COLUMNS}
                        rows={players}
                        getRowKey={(u) => u.userId}
                        tableClassName="tournament-details__players-table"
                      />
                    </div>
                  )}
                </section>
              </div>

              <section className="card tournament-details__panel">
                <h2 className="tournament-details__card-heading">Описание</h2>
                {hasDescription ? (
                  <p className="tournament-details__description-body">
                    {descriptionText}
                  </p>
                ) : (
                  <p className="tournament-details__muted">
                    Описания здесь нет.
                  </p>
                )}
              </section>
            </>
          ) : (
            <div className="tournament-details__cards-row tournament-details__cards-row--bracket">
              <div className="tournament-details__cards-row-inner">
                <section className="card tournament-details__panel tournament-details__card-block tournament-details__card-block--sections">
                  <h2 className="tournament-details__card-heading">Разделы</h2>
                  <nav className="tournament-details__nav">
                    <PrimaryButton
                      text="Инфо"
                      className="tournament-details__nav-btn"
                      onClick={() => handleTabChange("info")}
                    />
                    <PrimaryButton
                      text="Сетка"
                      className={`tournament-details__nav-btn${activeTab === "bracket" ? " tournament-details__nav-btn--active" : ""}`}
                      onClick={() => handleTabChange("bracket")}
                    />
                    <PrimaryButton
                      text="Участники"
                      className={`tournament-details__nav-btn${activeTab === "players" ? " tournament-details__nav-btn--active" : ""}`}
                      onClick={() => handleTabChange("players")}
                    />
                  </nav>
                </section>
                {activeTab === "bracket" &&
                players.length > 0 &&
                tourBracket !== null &&
                shouldShowWinnerCard ? (
                  <section
                    className="card tournament-details__panel tournament-details__winner tournament-details__card-block tournament-details__card-block--winner"
                    aria-live="polite"
                  >
                    <h3 className="tournament-details__card-heading">
                      Победитель
                    </h3>
                    {winnerPlayer ? (
                      <div className="tournament-details__winner-profile">
                        <div className="tournament-details__winner-avatar-wrap">
                          <Image
                            className="tournament-details__winner-avatar"
                            src={
                              winnerPlayer.photoUrl?.trim() ||
                              `https://picsum.photos/seed/winner-${winnerPlayer.userId}/800/800`
                            }
                            alt={`${winnerPlayer.firstName} ${winnerPlayer.lastName}`.trim()}
                            fill
                            unoptimized={Boolean(winnerPlayer.photoUrl?.trim())}
                          />
                        </div>
                        <p className="tournament-details__winner-name">
                          {[winnerPlayer.lastName, winnerPlayer.firstName]
                            .filter(Boolean)
                            .join(" ")}
                        </p>
                      </div>
                    ) : (
                      <p className="tournament-details__muted">
                        Кликните по игроку в финальном матче, чтобы выбрать
                        победителя.
                      </p>
                    )}
                  </section>
                ) : null}
              </div>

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
                        getRowKey={(u) => u.userId}
                        tableClassName="tournament-details__players-table"
                      />
                    </div>
                  )
                ) : playersLoading ? (
                  <p className="tournament-details__muted">
                    Загружаем список игроков…
                  </p>
                ) : playersError ? (
                  <p className="tournament-details__muted">{playersError}</p>
                ) : players.length === 0 ? (
                  <p className="tournament-details__muted">
                    Список участников пуст
                  </p>
                ) : tourBracket === null ? (
                  <p className="tournament-details__muted">
                    Нет игроков — сетку нельзя построить.
                  </p>
                ) : (
                  <TournamentBracket
                    bracket={tourBracket}
                    players={players}
                    onWinnerChange={setWinnerId}
                    canEditResults={true}
                    tournament={tournament}
                  />
                )}
              </section>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
