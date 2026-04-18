"use client";

import "../tournaments.css";
import "./tournamentsDetail.css";

import { useEffect, useMemo, useState } from "react";
import { useParams, useSearchParams } from "next/navigation";
import AppImage from "@/components/AppImage";

import BackLink from "@/components/BackLink";
import PrimaryButton from "@/components/button/PrimaryButton";
import Tooltip from "@/components/tooltip/Tooltip";
import { type TableColumn } from "@/components/list/DataTable";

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
import { tournamentStatusLabel } from "@/utils/tournamentStatus";
import AppBreadcrumbs from "@/components/AppBreadcrumbs";
import TournamentTabs, { Tab } from "@/components/tab/TournamentDetailTabs";
import { Flag, Info, Pen, Trophy, Play } from "lucide-react";
import PlayerTable from "@/components/list/PlayerTable";
import TournamentBracketTab from "@/components/tab/TournamentBracketTab";
import SecondaryButton from "@/components/button/SecondaryButton";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

const PARTICIPANTS_COLUMNS: TableColumn<TournamentPlayer>[] = [
  {
    key: "name",
    header: "Фамилия и имя",
    render: (u) => [u.lastName, u.firstName].filter(Boolean).join(" "),
  },
];

export default function TournamentDetailsPage() {
  const [activeTab, setActiveTab] = useState<Tab>("info");
  const [club, setClub] = useState<Club | null>(null);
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
    if (!tournament?.id) return;

    let cancelled = false;

    async function loadBracket() {
      const bracket = await tournamentService.getBracket(tournament!!.id);
      if (!cancelled) {
        setTourBracket(bracket);
      }
    }

    loadBracket();

    return () => {
      cancelled = true;
    };
  }, [tournament?.id]);

  useEffect(() => {
    const tab = searchParams.get("tab");
    if (tab === "bracket" || tab === "players") {
      setActiveTab(tab);
      return;
    }
    setActiveTab("info");
  }, [searchParams]);

  //TODO: РАЗОБРАТЬСЯ ЗДЕСЬ ДЕРЬМО РЕАЛИЗАЦИЯ ПРОВЕРКИ СОЗДАТЕЛЯ ТУРНИРА CANEDIT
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

  const finalWinnerId = useMemo(() => {
    const finalRound = tourBracket?.rounds.at(-1);
    const finalMatch = finalRound?.matches.at(0);
    return finalMatch?.winnerId ?? null;
  }, [tourBracket]);

  const winnerPlayer = useMemo(
    () => players.find((player) => player.userId === finalWinnerId) ?? null,
    [players, finalWinnerId],
  );
  const shouldShowWinnerCard =
    winnerPlayer !== null && tournament.status === "finished";

  function handleTabChange(nextTab: Tab) {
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
  const bracket = tournamentService.getBracket(parsedId);
  console.log(bracket);

  return (
    <main className="page-shell">
      <div className="page-shell__wrap max-w w-full">
        <div className="tournament-hero">
          <AppImage
            src={`https://picsum.photos/seed/avatar-${tournament.id + 1}/800/800`}
            alt="Картинка турнира"
            width={1400}
            height={288}
            className="tournament-hero__image"
          />

          <div className="tournament-hero__overlay tournament-hero__overlay--top" />

          <div className="tournament-hero__content">
            <AppBreadcrumbs items={[]} />

            <div className="tournament-hero__badges">
              <span className={`badge badge--status ${tournament.status}`}>
                {tournament.status === "ongoing" && (
                  <span className="badge__dot badge__dot--pulse" />
                )}
                {tournamentStatusLabel(tournament.status)}
              </span>

              <span className="badge badge--game">Снукер</span>

              <span className="badge badge--type">Открытый</span>
            </div>

            <h1 className="tournament-hero__title">{tournament.title}</h1>
          </div>
        </div>
        {tournament.status === "upcoming" && user && (
          <div className="registration-cta">
            <div className="registration-cta__info">
              <p className="registration-cta__title">Регистрация открыта</p>
            </div>

            {!isUserRegistered ? (
              <PrimaryButton
                text="Зарегистрироваться"
                onClick={handleRegisterTournament}
                className="registration-cta__button"
              />
            ) : (
              <PrimaryButton
                text="Отменить регистрацию"
                onClick={handleUnRegisterTournament}
                className="registration-cta__button registration-cta__button--danger"
              />
            )}
          </div>
        )}
        <div className="tournament-detail__actions">
          <TournamentTabs
            activeTab={activeTab}
            setActiveTab={setActiveTab}
            playersCount={tournament.players?.length ?? 0}
          />
          {user && canEditTournament && (
            <div className="tournament-detail__actions-manager-buttons">
              <SecondaryButton
                text="Редактировать"
                buttonIcon={Pen}
                onClick={() => router.push(`${parsedId}/update`)}
              />
              <Dialog>
                <DialogTrigger asChild>
                  <SecondaryButton text="Начать турнир" buttonIcon={Play} />
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Вы уверены?</DialogTitle>
                    <DialogDescription>
                      После того как вы начнете турнир, редактировать его будет
                      невозможно.
                    </DialogDescription>
                  </DialogHeader>
                  <DialogFooter showCloseButton>
                    <PrimaryButton
                      text="Начать турнир"
                      onClick={handleStartTournament}
                    />
                  </DialogFooter>
                </DialogContent>
              </Dialog>
              {tournament.status === "upcoming" &&
                (canStartTournament ? (
                  <Dialog>
                    <DialogTrigger asChild>
                      <SecondaryButton text="Начать турнир" buttonIcon={Play} />
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Вы уверены?</DialogTitle>
                        <DialogDescription>
                          После того как вы начнете турнир, редактировать его
                          будет невозможно.
                        </DialogDescription>
                      </DialogHeader>
                      <DialogFooter showCloseButton>
                        <PrimaryButton
                          text="Начать турнир"
                          onClick={handleStartTournament}
                        />
                      </DialogFooter>
                    </DialogContent>
                  </Dialog>
                ) : (
                  <Tooltip text="Нужно минимум 2 игрока">
                    <SecondaryButton
                      text="Начать турнир"
                      buttonIcon={Play}
                      disabled
                    />
                  </Tooltip>
                ))}
              {tournament.status === "ongoing" &&
                (winnerPlayer ? (
                  <SecondaryButton
                    text="Завершить турнир"
                    buttonIcon={Flag}
                    onClick={handleFinishTournament}
                  />
                ) : (
                  <Tooltip text="Выберите победителя перед завершением">
                    <SecondaryButton
                      text="Завершить турнир"
                      buttonIcon={Flag}
                      disabled
                    />
                  </Tooltip>
                ))}
            </div>
          )}
        </div>
        {activeTab === "info" && (
          <div className="tournament-info">
            <div className="tournament-info__main">
              <div className="card">
                <h3 className="card__title">
                  <Info size={14} className="card__icon" />
                  Описание
                </h3>

                <p className="card__text">{tournament.description}</p>
              </div>

              <div className="card">
                <h3 className="card__title">Формат проведения</h3>

                <div className="card__badge">Single Elimination · BO5 </div>

                <p className="card__text">
                  Single Elimination - это турнирная система, при которой
                  участник или команда выбывает из соревнований сразу после
                  первого поражения.
                </p>
              </div>
            </div>

            <div className="tournament-info__side">
              {shouldShowWinnerCard && winnerPlayer && (
                <div className="card winner-card">
                  <h3 className="card__title">
                    <Trophy size={14} className="card__icon" />
                    Победитель турнира
                  </h3>

                  <div className="winner-card__content">
                    <AppImage
                      src={
                        winnerPlayer.photoUrl ||
                        `https://picsum.photos/seed/winner-${winnerPlayer.userId}/160/160`
                      }
                      alt={`${winnerPlayer.firstName} ${winnerPlayer.lastName}`}
                      width={72}
                      height={72}
                      className="winner-card__avatar"
                    />

                    <div className="winner-card__meta">
                      <span className="winner-card__label">
                        Определен по финальному матчу
                      </span>
                      <strong className="winner-card__name">
                        {[winnerPlayer.lastName, winnerPlayer.firstName]
                          .filter(Boolean)
                          .join(" ")}
                      </strong>
                    </div>
                  </div>
                </div>
              )}

              <div className="card">
                <h3 className="card__title">Детали</h3>

                <div className="details">
                  {[
                    { label: "Организатор", value: tournament.club.name },
                    {
                      label: "Страна",
                      value: `${tournament.club.city}, ${tournament.club.country}`,
                    },
                    { label: "Адрес", value: club?.address },
                    {
                      label: "Дата начала",
                      value: formatDateTime(tournament.startDate),
                    },
                    //{ label: "Призовой", value: tournament.prizePool },
                  ].map(({ label, value }) => (
                    <div key={label} className="details__row">
                      <span className="details__label">{label}</span>
                      <span className="details__value">{value}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
        {activeTab === "players" && (
          <div className="tournament-players">
            <PlayerTable
              variant="tournament"
              players={tournament.players ?? []}
            />
          </div>
        )}
        {activeTab === "bracket" && (
          <TournamentBracketTab
            tournament={tournament}
            bracket={tourBracket}
            setBracket={setTourBracket}
            canEdit={canEditTournament}
          />
        )}
      </div>
    </main>
  );
}
