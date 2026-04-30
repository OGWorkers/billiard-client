"use client";

import "../tournaments.css";
import "./tournamentsDetail.css";
import "@/styles/application/cards.css";

import { useEffect, useMemo, useState } from "react";
import { useParams, useSearchParams, useRouter } from "next/navigation";
import AppImage from "@/components/media/AppImage";

import BackLink from "@/components/layout/BackLink";
import PrimaryButton from "@/components/button/PrimaryButton";
import SecondaryIconButton from "@/components/button/SecondaryIconButton";
import Tooltip from "@/components/tooltip/Tooltip";

import { useTournament } from "@/hooks/useTournament";
import { useTournamentPlayers } from "@/hooks/useTournamentPlayers";

import { formatDateTime } from "@/utils/formatDate";

import { Bracket, TournamentApplication } from "@/types/tournament";
import { tournamentService } from "@/services/tournamentsService";
import { useUserAuth } from "@/hooks/useUserAuth";
import { tournamentStatusLabel } from "@/utils/tournamentStatus";
import AppBreadcrumbs from "@/components/layout/AppBreadcrumbs";
import TournamentTabs, { Tab } from "@/components/tab/TournamentDetailTabs";
import { Flag, Info, Pen, Trophy, Play, Scale, MoveRight } from "lucide-react";
import PlayerTable from "@/components/list/PlayerTable";
import TournamentBracketTab from "@/components/tab/TournamentBracketTab";
import TournamentParticipationRequestCard from "@/components/application/TournamentParticipationRequestCard";
import LoadingSkeleton from "@/components/feedback/LoadingSkeleton";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import PrimaryArrowButton from "@/components/button/PrimaryArrowButton";

function TournamentDetailsSkeleton() {
  return (
    <div className="tournament-detail-skeleton" aria-hidden>
      <div className="tournament-detail-skeleton__hero">
        <div className="tournament-detail-skeleton__breadcrumbs" />
        <div className="tournament-detail-skeleton__badges">
          <span className="tournament-detail-skeleton__badge" />
          <span className="tournament-detail-skeleton__badge" />
          <span className="tournament-detail-skeleton__badge" />
        </div>
        <div className="tournament-detail-skeleton__title" />
      </div>

      <div className="tournament-detail-skeleton__actions">
        <span className="tournament-detail-skeleton__tab" />
        <span className="tournament-detail-skeleton__tab" />
        <span className="tournament-detail-skeleton__tab" />
      </div>

      <div className="tournament-info">
        <div className="tournament-info__main">
          <div className="card">
            <LoadingSkeleton lines={4} />
          </div>
          <div className="card">
            <LoadingSkeleton lines={4} />
          </div>
        </div>
        <div className="tournament-info__side">
          <div className="card">
            <LoadingSkeleton lines={5} />
          </div>
        </div>
      </div>
    </div>
  );
}

export default function TournamentDetailsPage() {
  const [open, setOpen] = useState(false);
  const { user } = useUserAuth();
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const searchParams = useSearchParams();

  const [tourBracket, setTourBracket] = useState<Bracket | null>(null);
  const [applications, setApplications] = useState<TournamentApplication[]>([]);
  const [applicationsLoading, setApplicationsLoading] = useState(false);
  const [hasUserApplied, setHasUserApplied] = useState(false);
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

  const { players } = useTournamentPlayers(tournament);

  const canEditTournament = useMemo(
    () =>
      user != null &&
      tournament != null &&
      (user.clubs?.some(
        (managedClub) => managedClub.id === tournament.clubId,
      ) ??
        false),
    [user, tournament],
  );

  const activeTab = useMemo<Tab>(() => {
    const tabParam = searchParams.get("tab");
    if (tabParam === "bracket" || tabParam === "players")
      return tabParam as Tab;
    if (tabParam === "applications" && canEditTournament) return "applications";
    return "info";
  }, [searchParams, canEditTournament]);

  useEffect(() => {
    if (!tournament?.id) return;

    let cancelled = false;

    async function loadBracket() {
      const bracket = await tournamentService.getBracket(tournament!.id);
      if (!cancelled) {
        setTourBracket(bracket);
      }
    }

    loadBracket();

    return () => {
      cancelled = true;
    };
  }, [tournament]);

  useEffect(() => {
    if (!user || !parsedId || canEditTournament) return;

    let cancelled = false;

    tournamentService.getApplicationsByUser().then((data) => {
      if (!cancelled) setHasUserApplied(data.some((a) => a.tournamentId === parsedId));
    }).catch(() => {});

    return () => { cancelled = true; };
  }, [user, parsedId, canEditTournament]);

  useEffect(() => {
    if (activeTab !== "applications" || !canEditTournament || !parsedId) return;

    let cancelled = false;

    async function loadApplications() {
      setApplicationsLoading(true);
      try {
        const data = await tournamentService.getApplications(parsedId!);
        if (!cancelled) setApplications(data);
      } catch {
        if (!cancelled) setApplications([]);
      } finally {
        if (!cancelled) setApplicationsLoading(false);
      }
    }

    void loadApplications();
    return () => { cancelled = true; };
  }, [activeTab, canEditTournament, parsedId]);

  const finalWinnerId = useMemo(() => {
    const finalRound = tourBracket?.rounds.at(-1);
    const finalMatch = finalRound?.matches.at(0);
    return finalMatch?.winnerId ?? null;
  }, [tourBracket]);

  const winnerPlayer = useMemo(
    () => players.find((player) => player.userId === finalWinnerId) ?? null,
    [players, finalWinnerId],
  );

  const bracketTypeLabel = useMemo(() => {
    if (!tourBracket?.type) return "Формат не указан";
    if (tourBracket.type === "single_elimination") return "Single Elimination";
    if (tourBracket.type === "double_elimination") return "Double Elimination";
    return tourBracket.type;
  }, [tourBracket]);

  const matchesRuleLabel = useMemo(() => {
    if (!tourBracket?.matchesRule || !tourBracket.targetValue)
      return "Правило не указано";
    if (tourBracket.matchesRule === "best_of")
      return `BO${tourBracket.targetValue}`;
    if (tourBracket.matchesRule === "race_to")
      return `Race to ${tourBracket.targetValue}`;
    return `${tourBracket.matchesRule} ${tourBracket.targetValue}`;
  }, [tourBracket]);

  // const handleRegisterTournament = async () => {
  //   if (!tournament) return;
  //   await tournamentService.registerUser(tournament.id);
  //   setTournament(await tournamentService.getById(tournament.id));
  // };

  const handleRegisterTournament = () => {
    if (!parsedId) return;
    router.push(`/tournaments/${parsedId}/registration`);
  };

  const handleUnRegisterTournament = async () => {
    if (!tournament) return;
    await tournamentService.unRegisterUser(tournament.id);
    const refreshed = await tournamentService.getById(tournament.id);
    if (refreshed) setTournament(refreshed);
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
      <main className="page-shell">
        <div className="page-shell__wrap max-w w-full">
          <TournamentDetailsSkeleton />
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

  const isUserRegistered =
    user != null && players.some((player) => player.userId === user.id);
  const canStartTournament = players.length >= 2;
  const shouldShowWinnerCard =
    winnerPlayer !== null && tournament.status === "finished";

  function handleTabChange(nextTab: Tab) {
    if (parsedId == null) return;
    if (nextTab === "applications" && !canEditTournament) return;

    // setActiveTab здесь больше не нужен, так как изменение URL
    // автоматически обновит значение activeTab через useMemo выше.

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
    setOpen(false);
    const refreshed = await tournamentService.getById(tournament.id);
    if (refreshed) setTournament(refreshed);
  };

  const handleFinishTournament = async () => {
    if (!tournament) return;
    await tournamentService.finish(tournament.id);
    const refreshed = await tournamentService.getById(tournament.id);
    if (refreshed) setTournament(refreshed);
  };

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
            <AppBreadcrumbs
              items={[]}
              className="tournament-hero__breadcrumbs"
            />

            <div className="tournament-hero__badges">
              <span className={`badge badge--status ${tournament.status}`}>
                {tournamentStatusLabel(tournament.status)}
              </span>

              <span className="badge badge--game">Русский бильярд</span>

              <span className="badge badge--type">Открытый</span>
            </div>

            <h1 className="tournament-hero__title">{tournament.title}</h1>
          </div>
        </div>
        {tournament.status === "upcoming" && user && !canEditTournament && (
          <div className="registration-cta">
            <div className="registration-cta__info">
              <p className="registration-cta__title">Регистрация открыта</p>
            </div>

            {!isUserRegistered ? (
              <PrimaryArrowButton
                text={hasUserApplied ? "Вы уже отправляли заявку" : "Зарегистрироваться"}
                onClick={handleRegisterTournament}
                className="registration-cta__button"
                arrow={MoveRight}
                disabled={hasUserApplied}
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
            setActiveTab={handleTabChange}
            playersCount={tournament.players?.length ?? 0}
            showApplicationsTab={canEditTournament}
          />
          {user && canEditTournament && (
            <div className="tournament-detail__actions-manager-buttons">
              {tournament.status === "upcoming" ? (
                <SecondaryIconButton
                  text="Редактировать"
                  icon={Pen}
                  onClick={() => router.push(`/tournaments/${parsedId}/update`)}
                />
              ) : null}
              {tournament.status === "upcoming" &&
                (canStartTournament ? (
                  <Dialog open={open} onOpenChange={setOpen}>
                    <DialogTrigger asChild>
                      <SecondaryIconButton text="Начать турнир" icon={Play} />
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
                    <SecondaryIconButton
                      text="Начать турнир"
                      icon={Play}
                      disabled
                    />
                  </Tooltip>
                ))}
              {tournament.status === "ongoing" &&
                (winnerPlayer ? (
                  <SecondaryIconButton
                    text="Завершить турнир"
                    icon={Flag}
                    onClick={handleFinishTournament}
                  />
                ) : (
                  <Tooltip text="Выберите победителя перед завершением">
                    <SecondaryIconButton
                      text="Завершить турнир"
                      icon={Flag}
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
                {tournament.description ? (
                  <p className="card__text">{tournament.description}</p>
                ) : (
                  <p className="card__text">Нет описания.</p>
                )}
              </div>

              <div className="card">
                <h3 className="card__title">
                  <Scale size={14} className="card__icon" />
                  Формат проведения
                </h3>
                <div className="card__badge">
                  {bracketTypeLabel} · {matchesRuleLabel}
                </div>
                {bracketTypeLabel === "Single Elimination" ? (
                  <p className="card__text">
                    Single Elimination - это турнирная система, при которой
                    участник или команда выбывает из соревнований сразу после
                    первого поражения.
                  </p>
                ) : bracketTypeLabel === "Double Elimination" ? (
                  <p className="card__text">
                    Double Elimination - это турнирная система, при которой
                    участник или команда выбывает из соревнований только после
                    второго поражения.
                  </p>
                ) : (
                  <p className="card__text">
                    Формат проведения еще не описан.
                  </p>
                )}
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
                <h3 className="card__title">
                  <Info size={14} className="card__icon" /> Детали
                </h3>

                <div className="details">
                  {[
                    { label: "Организатор", value: tournament.club.name },
                    {
                      label: "Страна",
                      value: `${tournament.club.city}, ${tournament.club.country}`,
                    },
                    { label: "Адрес", value: "—" },
                    {
                      label: "Дата начала",
                      value: formatDateTime(tournament.startDate),
                    },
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
        {activeTab === "applications" && canEditTournament && (
          <div className="profile-applications-list">
            {applicationsLoading ? (
              <LoadingSkeleton lines={4} />
            ) : applications.length === 0 ? (
              <p className="profile-page__status">Заявок пока нет.</p>
            ) : (
              applications.map((app) => (
                <TournamentParticipationRequestCard
                  key={app.id}
                  application={app}
                  onStatusChange={(id, status) =>
                    setApplications((prev) =>
                      prev.map((a) => (a.id === id ? { ...a, status } : a))
                    )
                  }
                />
              ))
            )}
          </div>
        )}
      </div>
    </main>
  );
}
