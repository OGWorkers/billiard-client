"use client";

import "../tournaments.css";
import "./tournamentsDetail.css";
import "@/styles/application/cards.css";

import { useEffect, useMemo, useState } from "react";
import { useParams, useSearchParams, useRouter } from "next/navigation";
import AppImage from "@/components/media/AppImage";
import TournamentCoverPlaceholder from "@/components/tournament/TournamentCoverPlaceholder";
import { toApiAssetUrl } from "@/lib/apiAsset";

import BackLink, { NAV_FROM, withNavigationFrom } from "@/components/layout/BackLink";
import Link from "next/link";
import PrimaryButton from "@/components/button/PrimaryButton";
import SecondaryButton from "@/components/button/SecondaryButton";
import SecondaryIconButton from "@/components/button/SecondaryIconButton";
import Tooltip from "@/components/tooltip/Tooltip";

import { useTournament } from "@/hooks/useTournament";
import { useTournamentPlayers } from "@/hooks/useTournamentPlayers";
import { useApplicationUnread } from "@/hooks/useApplicationUnread";
import { realtimeClient } from "@/lib/realtime/wsClient";

import { formatDateTime } from "@/utils/formatDate";

import type { Match } from "@/types/match";
import {
  Bracket,
  FinishTournamentResponse,
  TournamentApplication,
} from "@/types/tournament";
import { tournamentService } from "@/services/tournamentsService";
import { authService } from "@/services/authService";
import { useUserAuth } from "@/hooks/useUserAuth";
import { useToast } from "@/components/toast/ToastProvider";
import { getUserErrorMessage } from "@/utils/userError";
import { tournamentStatusLabel } from "@/utils/tournamentStatus";
import {
  getTournamentVenueLocation,
  getTournamentVenuePhone,
} from "@/utils/tournamentVenue";
import { getBilliardTypeLabel, getTournamentScaleLabel } from "@/utils/tournamentMeta";
import AppBreadcrumbs from "@/components/layout/AppBreadcrumbs";
import TournamentTabs, { Tab } from "@/components/tab/TournamentDetailTabs";
import { Flag, Info, Pen, Trophy, Play, Scale, MoveRight } from "lucide-react";
import TournamentParticipantsPanel from "@/components/tournament/TournamentParticipantsPanel";
import TournamentBracketTab from "@/components/tab/TournamentBracketTab";
import TournamentParticipationRequestCard from "@/components/application/TournamentParticipationRequestCard";
import LoadingSkeleton from "@/components/feedback/LoadingSkeleton";
import { UserAvatar } from "@/components/user/UserAvatar";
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

type WinnerDisplayRow = {
  place: number;
  userId: number;
  firstName: string;
  lastName: string;
  photoUrl: string | null;
};

type TournamentMatchPatch = {
  id: number;
  score1?: number;
  score2?: number;
  status?: string;
  winnerId?: number | null;
};

type TournamentRealtimePayload = {
  tournamentId?: number;
  status?: string;
  match?: TournamentMatchPatch;
};

function applyMatchPatch(match: Match, patch: TournamentMatchPatch): Match {
  let next = match;
  if (typeof patch.status === "string") {
    next = { ...next, status: patch.status };
  }
  if (typeof patch.score1 === "number") {
    next = { ...next, score1: patch.score1 };
  }
  if (typeof patch.score2 === "number") {
    next = { ...next, score2: patch.score2 };
  }
  if ("winnerId" in patch) {
    next = { ...next, winnerId: patch.winnerId ?? null };
  }
  return next;
}

function patchMatches(matches: Match[] | undefined, patch: TournamentMatchPatch): [Match[] | undefined, boolean] {
  if (!matches || matches.length === 0) return [matches, false];

  let changed = false;
  const next = matches.map((match) => {
    if (match.id !== patch.id) return match;
    changed = true;
    return applyMatchPatch(match, patch);
  });

  return [next, changed];
}

function patchBracketMatch(bracket: Bracket | null, patch: TournamentMatchPatch): Bracket | null {
  if (!bracket) return bracket;

  let changed = false;

  const rounds = bracket.rounds?.map((round) => {
    const [matches, hasChanged] = patchMatches(round.matches, patch);
    if (hasChanged) changed = true;
    return hasChanged ? { ...round, matches: matches ?? round.matches } : round;
  });

  const winnersRounds = bracket.winnersRounds?.map((round) => {
    const [matches, hasChanged] = patchMatches(round.matches, patch);
    if (hasChanged) changed = true;
    return hasChanged ? { ...round, matches: matches ?? round.matches } : round;
  });

  const losersRounds = bracket.losersRounds?.map((round) => {
    const [matches, hasChanged] = patchMatches(round.matches, patch);
    if (hasChanged) changed = true;
    return hasChanged ? { ...round, matches: matches ?? round.matches } : round;
  });

  let thirdPlace = bracket.thirdPlace;
  if (thirdPlace) {
    const [matches, hasChanged] = patchMatches(thirdPlace.matches, patch);
    if (hasChanged) {
      changed = true;
      thirdPlace = { ...thirdPlace, matches: matches ?? thirdPlace.matches };
    }
  }

  let final = bracket.final;
  if (final?.id === patch.id) {
    changed = true;
    final = applyMatchPatch(final, patch);
  }

  let grandFinal = bracket.grandFinal;
  if (grandFinal?.id === patch.id) {
    changed = true;
    grandFinal = applyMatchPatch(grandFinal, patch);
  }

  let grandFinalReset = bracket.grandFinalReset;
  if (grandFinalReset?.id === patch.id) {
    changed = true;
    grandFinalReset = applyMatchPatch(grandFinalReset, patch);
  }

  if (!changed) return bracket;

  return {
    ...bracket,
    rounds,
    winnersRounds,
    losersRounds,
    thirdPlace,
    final,
    grandFinal,
    grandFinalReset,
  };
}

/** Матч, в котором зафиксирован победитель турнира (для вычисления 2-го места без ответа /finish). */
function getChampionDecidingMatch(
  bracket: Bracket | null,
  championId: number | null,
): Match | null {
  if (!bracket || championId == null) return null;
  if (bracket.type === "double_elimination") {
    const ordered: Array<Match | null | undefined> = [
      bracket.grandFinalReset,
      bracket.grandFinal,
      bracket.final,
    ];
    for (const m of ordered) {
      if (m?.winnerId === championId) return m;
    }
    return null;
  }
  const last = bracket.rounds?.at(-1)?.matches?.at(0);
  return last?.winnerId === championId ? last : null;
}

function getOpponentId(match: Match | null, winnerId: number | null): number | null {
  if (!match || winnerId == null) return null;
  if (match.player1Id === winnerId) return match.player2Id;
  if (match.player2Id === winnerId) return match.player1Id;
  return null;
}

const WINNER_PLACE_ROW_CLASS: Record<number, string> = {
  1: "winner-card__row--place-1",
  2: "winner-card__row--place-2",
  3: "winner-card__row--place-3",
};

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
  const { user, setUser, initialized, hasToken } = useUserAuth();
  const { showToast } = useToast();
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const searchParams = useSearchParams();

  const [tourBracket, setTourBracket] = useState<Bracket | null>(null);
  const [finishResult, setFinishResult] = useState<FinishTournamentResponse | null>(null);
  const [applications, setApplications] = useState<TournamentApplication[]>([]);
  const [applicationsLoading, setApplicationsLoading] = useState(false);
  /** Заявка текущего пользователя на этот турнир (для CTA и отмены). */
  const [userTournamentApplication, setUserTournamentApplication] = useState<TournamentApplication | null>(
    null,
  );
  const routeSlug = useMemo(() => {
    const value = params?.id?.trim();
    return value ? value : null;
  }, [params?.id]);

  const {
    tournament,
    setTournament,
    error: loadError,
    reload,
  } = useTournament(routeSlug);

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

  const applicationUnreadEnabled = Boolean(
    initialized && hasToken && user && canEditTournament && tournament?.id,
  );
  const {
    organizerUnreadFor,
    refresh: refreshApplicationUnread,
    markTournamentApplicationsSeen,
  } = useApplicationUnread(applicationUnreadEnabled);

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
    if (!user || !tournament?.id) return;

    if (canEditTournament) {
      setUserTournamentApplication(null);
      return;
    }

    let cancelled = false;

    tournamentService
      .getApplicationsByUser()
      .then((data) => {
        if (cancelled) return;
        const mine = data.find((a) => a.tournamentId === tournament.id) ?? null;
        setUserTournamentApplication(mine);
      })
      .catch(() => {
        if (!cancelled) setUserTournamentApplication(null);
      });

    return () => {
      cancelled = true;
    };
  }, [user, tournament?.id, canEditTournament]);

  useEffect(() => {
    if (activeTab !== "applications" || !canEditTournament || !tournament?.id) return;
    const tournamentId = tournament.id;

    let cancelled = false;

    async function loadApplications() {
      setApplicationsLoading(true);
      try {
        const data = await tournamentService.getApplications(tournamentId);
        if (!cancelled) setApplications(data);
      } catch {
        if (!cancelled) setApplications([]);
      } finally {
        if (!cancelled) setApplicationsLoading(false);
      }
    }

    void loadApplications();
    return () => { cancelled = true; };
  }, [activeTab, canEditTournament, tournament?.id]);

  useEffect(() => {
    if (activeTab !== "applications" || !canEditTournament || !tournament?.id) return;
    let cancelled = false;
    const tid = tournament.id;
    void (async () => {
      try {
        await markTournamentApplicationsSeen(tid);
      } catch {
        /* mark-seen недоступен — всё равно обновим сводку */
      }
      if (!cancelled) await refreshApplicationUnread();
    })();
    return () => {
      cancelled = true;
    };
  }, [
    activeTab,
    canEditTournament,
    tournament?.id,
    markTournamentApplicationsSeen,
    refreshApplicationUnread,
  ]);

  useEffect(() => {
    if (!tournament?.id) return;

    const tournamentId = tournament.id;
    const roomName = `tournament:${tournamentId}`;

    const unsubscribe = realtimeClient.subscribe([roomName], (incoming) => {
      const payload =
        incoming.payload && typeof incoming.payload === "object"
          ? (incoming.payload as TournamentRealtimePayload)
          : null;

      if (
        payload &&
        typeof payload.tournamentId === "number" &&
        payload.tournamentId !== tournamentId
      ) {
        return;
      }

      if (incoming.event === "tournament.updated") {
        if (typeof payload?.status === "string") {
          setTournament((current) =>
            current ? { ...current, status: payload.status ?? current.status } : current,
          );
        } else {
          void (async () => {
            const refreshed = await tournamentService.getById(tournamentId);
            if (refreshed) setTournament(refreshed);
          })();
        }
        return;
      }

      if (incoming.event === "tournament.participants.updated") {
        void (async () => {
          const refreshed = await tournamentService.getById(tournamentId);
          if (refreshed) setTournament(refreshed);

          if (activeTab === "applications" && canEditTournament) {
            const nextApplications = await tournamentService.getApplications(tournamentId);
            setApplications(nextApplications);
          }
        })();
        return;
      }

      if (incoming.event === "tournament.bracket.updated") {
        void (async () => {
          const refreshedBracket = await tournamentService.getBracket(tournamentId);
          setTourBracket(refreshedBracket);
        })();
        return;
      }

      if (incoming.event === "tournament.match.updated") {
        if (payload?.match?.id) {
          setTourBracket((current) => patchBracketMatch(current, payload.match!));
          return;
        }

        void (async () => {
          const refreshedBracket = await tournamentService.getBracket(tournamentId);
          setTourBracket(refreshedBracket);
        })();
      }
    });

    return () => {
      unsubscribe();
    };
  }, [activeTab, canEditTournament, tournament?.id, setTournament]);

  const finalWinnerId = useMemo(() => {
    if (!tourBracket) return null;
    if (tourBracket.type === "double_elimination") {
      return (
        tourBracket.grandFinalReset?.winnerId ??
        tourBracket.grandFinal?.winnerId ??
        tourBracket.final?.winnerId ??
        null
      );
    }
    const finalRound = tourBracket.rounds?.at(-1);
    return finalRound?.matches.at(0)?.winnerId ?? null;
  }, [tourBracket]);

  const winnerPlayer = useMemo(
    () => players.find((player) => player.userId === finalWinnerId) ?? null,
    [players, finalWinnerId],
  );

  const standings = useMemo(() => {
    if (!finishResult) return null;
    return [
      { place: 1, player: finishResult.top1 },
      { place: 2, player: finishResult.top2 },
      { place: 3, player: finishResult.top3 },
    ].filter(
      (entry): entry is { place: number; player: NonNullable<typeof entry.player> } =>
        entry.player != null,
    );
  }, [finishResult]);

  const winnerDisplayRows = useMemo((): WinnerDisplayRow[] => {
    if (standings && standings.length > 0) {
      return standings.map((s) => {
        const tp = players.find((p) => p.userId === s.player.userId) ?? null;
        return {
          place: s.place,
          userId: s.player.userId,
          firstName: tp?.firstName ?? s.player.firstName ?? "",
          lastName: tp?.lastName ?? s.player.lastName ?? "",
          photoUrl: tp?.photoUrl ?? null,
        };
      });
    }

    const rows: WinnerDisplayRow[] = [];
    if (tournament?.status !== "finished") return rows;

    if (finalWinnerId != null) {
      const first = players.find((p) => p.userId === finalWinnerId) ?? null;
      if (first) {
        rows.push({
          place: 1,
          userId: first.userId,
          firstName: first.firstName,
          lastName: first.lastName,
          photoUrl: first.photoUrl,
        });
      }
    }

    const deciding = getChampionDecidingMatch(tourBracket, finalWinnerId);
    const runnerUpId = getOpponentId(deciding, finalWinnerId);
    if (runnerUpId != null) {
      const second = players.find((p) => p.userId === runnerUpId);
      if (second && !rows.some((r) => r.userId === second.userId)) {
        rows.push({
          place: 2,
          userId: second.userId,
          firstName: second.firstName,
          lastName: second.lastName,
          photoUrl: second.photoUrl,
        });
      }
    }

    const thirdMatch = tourBracket?.thirdPlace?.matches?.[0];
    if (thirdMatch?.winnerId != null) {
      const third = players.find((p) => p.userId === thirdMatch.winnerId);
      if (third && !rows.some((r) => r.userId === third.userId)) {
        rows.push({
          place: 3,
          userId: third.userId,
          firstName: third.firstName,
          lastName: third.lastName,
          photoUrl: third.photoUrl,
        });
      }
    }

    return rows;
  }, [standings, players, tournament?.status, finalWinnerId, tourBracket]);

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

  const formatParagraphs = useMemo(() => {
    const out: string[] = [];

    if (tourBracket?.type === "single_elimination") {
      out.push(
        "Single Elimination (на вылет): поражение в матче означает выбывание из турнира.",
      );
    } else if (tourBracket?.type === "double_elimination") {
      out.push(
        "Double Elimination: чтобы выбыть, нужно проиграть дважды. Проигравшие в верхней сетке продолжают борьбу в нижней.",
      );
    }

    const rule = tourBracket?.matchesRule;
    const target = tourBracket?.targetValue ?? 0;
    if (rule === "race_to" && target > 0) {
      out.push(
        `Race to ${target}: матч идёт до ${target} побед — кто первым выигрывает ${target}, тот побеждает в матче.`,
      );
    } else if (rule === "best_of" && target > 0) {
      const need = Math.floor(target / 2) + 1;
      out.push(
        `BO${target} (best of ${target}): серия из ${target} партий, для победы в матче нужно выиграть ${need}.`,
      );
    }

    if (tourBracket?.hasThirdPlace) {
      out.push(
        "Предусмотрен отдельный матч за 3-е место между проигравшими в полуфиналах.",
      );
    }

    return out;
  }, [tourBracket]);

  const handleRegisterTournament = () => {
    const publicSlug = tournament?.slug || routeSlug;
    if (!publicSlug) return;
    router.push(`/tournaments/${publicSlug}/registration`);
  };

  const handleCancelApplication = async () => {
    if (!userTournamentApplication || !tournament) return;
    try {
      await tournamentService.cancelApplication(userTournamentApplication.id);
      setUserTournamentApplication(null);
      showToast({ variant: "success", message: "Заявка отменена. При желании можно подать новую." });
      const refreshed = await tournamentService.getById(tournament.id);
      if (refreshed) setTournament(refreshed);
    } catch (e) {
      showToast({
        variant: "error",
        message: getUserErrorMessage(e, "Не удалось отменить заявку"),
      });
    }
  };

  const handleUnRegisterTournament = async () => {
    if (!tournament) return;
    await tournamentService.unRegisterUser(tournament.id);
    const refreshed = await tournamentService.getById(tournament.id);
    if (refreshed) setTournament(refreshed);
  };

  useEffect(() => {
    if (!routeSlug || !tournament?.slug) return;
    if (!/^\d+$/.test(routeSlug)) return;
    if (routeSlug === tournament.slug) return;

    const query = searchParams.toString();
    const destination = query
      ? `/tournaments/${tournament.slug}?${query}`
      : `/tournaments/${tournament.slug}`;
    router.replace(destination);
  }, [routeSlug, tournament?.slug, searchParams, router]);

  const registrationBlocked = useMemo(() => {
    const app = userTournamentApplication;
    if (!app) return false;
    return (
      app.status === "pending" || app.status === "approved" || app.status === "rejected"
    );
  }, [userTournamentApplication]);

  const canCancelPendingApplication =
    userTournamentApplication?.status === "pending" && tournament?.status === "upcoming";

  if (routeSlug === null) {
    return (
      <main className="tournaments-page tournament-details-page">
        <BackLink href="/tournaments">← К списку турниров</BackLink>
        <div className="tournament-details__state">
          <h1 className="tournaments-title">Некорректный адрес</h1>
          <p className="tournament-details__muted">
            Проверьте slug турнира в адресной строке.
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
    winnerDisplayRows.length > 0 && tournament.status === "finished";

  function handleTabChange(nextTab: Tab) {
    const publicSlug = tournament?.slug || routeSlug;
    if (!publicSlug) return;
    if (nextTab === "applications" && !canEditTournament) return;

    const nextParams = new URLSearchParams(searchParams.toString());
    if (nextTab === "info") {
      nextParams.delete("tab");
    } else {
      nextParams.set("tab", nextTab);
    }

    const query = nextParams.toString();
    const nextUrl = query
      ? `/tournaments/${publicSlug}?${query}`
      : `/tournaments/${publicSlug}`;
    router.replace(nextUrl, { scroll: false });
  }

  const handleReorderSeeds = async (order: number[]) => {
    if (!tournament) return;
    await tournamentService.updateSeeds(tournament.id, order);
    const refreshed = await tournamentService.getById(tournament.id);
    if (refreshed) setTournament(refreshed);
  };

  const handleStartTournament = async () => {
    if (!tournament) return;
    await tournamentService.start(tournament.id);
    setOpen(false);
    const refreshed = await tournamentService.getById(tournament.id);
    if (refreshed) setTournament(refreshed);
  };

  const handleFinishTournament = async () => {
    if (!tournament) return;
    try {
      const result = await tournamentService.finish(tournament.id);
      setFinishResult(result);
      const refreshed = await tournamentService.getById(tournament.id);
      if (refreshed) setTournament(refreshed);
      const refreshedBracket = await tournamentService.getBracket(tournament.id);
      setTourBracket(refreshedBracket);
      showToast({
        variant: "success",
        message: "Турнир завершён. Итоги и рейтинг обновлены на сервере.",
      });
      if (user) {
        try {
          const nextUser = await authService.me();
          setUser(nextUser);
        } catch {
          /* не блокируем завершение турнира */
        }
      }
    } catch (err: unknown) {
      showToast({
        variant: "error",
        message: getUserErrorMessage(err, "Не удалось завершить турнир."),
      });
    }
  };

  return (
    <main className="page-shell">
      <div className="page-shell__wrap max-w w-full">
        <div className="tournament-hero">
          {tournament.coverUrl?.trim() ? (
            <AppImage
              src={toApiAssetUrl(tournament.coverUrl)}
              alt=""
              fill
              sizes="100vw"
              className="tournament-hero__image"
              unoptimized
            />
          ) : (
            <div className="tournament-hero__placeholder" aria-hidden>
              <TournamentCoverPlaceholder variant="hero" />
            </div>
          )}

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

              <span className="badge badge--game">
                {getBilliardTypeLabel(tournament.billiardType)}
              </span>

              <span className="badge badge--type">
                {getTournamentScaleLabel(tournament.scale)}
              </span>
            </div>

            <h1 className="tournament-hero__title">{tournament.title}</h1>
          </div>
        </div>
        {tournament.status === "upcoming" && user && !canEditTournament && (
          <div className="registration-cta">
            <div className="registration-cta__info">
              <p className="registration-cta__title">Регистрация на турнир открыта</p>
              {userTournamentApplication?.status === "pending" ? (
                <p className="registration-cta__hint">Заявка на рассмотрении у организаторов.</p>
              ) : null}
              {userTournamentApplication?.status === "rejected" ? (
                <p className="registration-cta__hint">
                  Организатор отклонил заявку. Повторная подача недоступна.
                </p>
              ) : null}
              {userTournamentApplication?.status === "approved" && !isUserRegistered ? (
                <p className="registration-cta__hint">Заявка одобрена. Ожидайте появления в списке участников.</p>
              ) : null}
            </div>

            {!isUserRegistered ? (
              <div className="registration-cta__buttons">
                {canCancelPendingApplication ? (
                  <SecondaryButton
                    text="Отменить заявку"
                    onClick={() => void handleCancelApplication()}
                    className="registration-cta__button registration-cta__button--secondary"
                  />
                ) : null}
                <PrimaryArrowButton
                  text={
                    userTournamentApplication?.status === "rejected"
                      ? "Подача заявки недоступна"
                      : registrationBlocked
                        ? "Вы уже отправили заявку"
                        : "Зарегистрироваться"
                  }
                  onClick={handleRegisterTournament}
                  className="registration-cta__button"
                  arrow={MoveRight}
                  disabled={registrationBlocked}
                />
              </div>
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
            applicationsUnreadCount={organizerUnreadFor(tournament.id)}
          />
          {user && canEditTournament && (
            <div className="tournament-detail__actions-manager-buttons">
              {tournament.status === "upcoming" ? (
                <SecondaryIconButton
                  text="Редактировать"
                  icon={Pen}
                  onClick={() => router.push(`/tournaments/${tournament.id}/update`)}
                />
              ) : null}
              {tournament.status === "upcoming" &&
                (canStartTournament ? (
                  <Dialog open={open} onOpenChange={setOpen}>
                    <DialogTrigger asChild>
                      <SecondaryIconButton text="Начать турнир" icon={Play} />
                    </DialogTrigger>
                    <DialogContent className="tournament-start-dialog">
                      <DialogHeader>
                        <DialogTitle>Вы уверены?</DialogTitle>
                        <DialogDescription className="tournament-start-dialog__description">
                          После того как вы начнете турнир, редактировать его
                          будет невозможно.
                        </DialogDescription>
                      </DialogHeader>
                      <DialogFooter showCloseButton className="tournament-start-dialog__footer">
                        <PrimaryButton
                          text="Начать турнир"
                          className="tournament-start-dialog__submit"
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
              {tournament.description ? (
                <div className="card">
                  <h3 className="card__title">
                    <Info size={14} className="card__icon" />
                    Описание
                  </h3>
                  <p className="card__text">{tournament.description}</p>
                </div>
              ) : null}

              <div className="card">
                <h3 className="card__title">
                  <Scale size={14} className="card__icon" />
                  Формат проведения
                </h3>
                <div className="card__badge">
                  {bracketTypeLabel} · {matchesRuleLabel}
                  {tourBracket?.hasThirdPlace ? " · Матч за 3-е место" : ""}
                </div>
                {formatParagraphs.length > 0 ? (
                  formatParagraphs.map((text, index) => (
                    <p key={index} className="card__text">
                      {text}
                    </p>
                  ))
                ) : (
                  <p className="card__text">Формат проведения еще не описан.</p>
                )}
              </div>
            </div>

            <div className="tournament-info__side">
              {shouldShowWinnerCard && (
                <div className="card winner-card">
                  <h3 className="card__title">
                    <Trophy size={14} className="card__icon" />
                    Итоги турнира
                  </h3>

                  <div className="winner-card__places">
                    {winnerDisplayRows.map((row) => (
                      <Link
                        key={`${row.place}-${row.userId}`}
                        href={withNavigationFrom(`/profile/${row.userId}`, {
                          from: NAV_FROM.tournament,
                          id: tournament.id,
                        })}
                        className={`winner-card__content winner-card__row ${WINNER_PLACE_ROW_CLASS[row.place] ?? WINNER_PLACE_ROW_CLASS[1]}`}
                      >
                        <UserAvatar
                          photoUrl={row.photoUrl}
                          alt={`${row.firstName} ${row.lastName}`}
                          variant="winner"
                        />
                        <div className="winner-card__meta">
                          <span className="winner-card__label">
                            {row.place} место
                          </span>
                          <strong className="winner-card__name">
                            {[row.lastName, row.firstName].filter(Boolean).join(" ") ||
                              `Игрок #${row.userId}`}
                          </strong>
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              <div className="card">
                <h3 className="card__title">
                  <Info size={14} className="card__icon" /> Детали
                </h3>

                <div className="details">
                  <div className="details__row">
                    <span className="details__label">Организатор</span>
                    <span className="details__value">{tournament.club.name}</span>
                  </div>
                  <div className="details__row">
                    <span className="details__label">Где играем</span>
                    <span className="details__value">
                      {getTournamentVenueLocation(tournament)}
                    </span>
                  </div>
                  <div className="details__row">
                    <span className="details__label">Страна</span>
                    <span className="details__value">
                      {tournament.club.country?.trim() || "—"}
                    </span>
                  </div>
                  <div className="details__row">
                    <span className="details__label">Телефон</span>
                    <span className="details__value">
                      {(() => {
                        const phone = getTournamentVenuePhone(tournament);
                        if (!phone) return "—";
                        return (
                          <a href={`tel:${phone.replace(/\s/g, "")}`} className="tournament-detail__tel-link">
                            {phone}
                          </a>
                        );
                      })()}
                    </span>
                  </div>
                  <div className="details__row">
                    <span className="details__label">Дата начала</span>
                    <span className="details__value">
                      {formatDateTime(tournament.startDate)}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
        {activeTab === "players" && (
          <div className="tournament-players">
            <TournamentParticipantsPanel
              players={tournament.players ?? []}
              canEdit={canEditTournament && tournament.status !== "finished"}
              onReorder={handleReorderSeeds}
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
                  tournamentStatus={tournament.status}
                  onStatusChange={(id, status) => {
                    setApplications((prev) =>
                      prev.map((a) => (a.id === id ? { ...a, status } : a)),
                    );
                    void refreshApplicationUnread();
                  }}
                />
              ))
            )}
          </div>
        )}
      </div>
    </main>
  );
}
