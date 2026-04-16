"use client";

import "../tournaments.css";
import "./tournamentsDetail.css"

import Image from "next/image";
import { useEffect, useMemo, useState } from "react";
import { useParams, useSearchParams } from "next/navigation";
import AppImage from "@/components/AppImage"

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
import AppBreadcrumbs from "@/components/AppBreadcrumbs";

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
        <div className="relative h-56 md:h-72 overflow-hidden">
          <AppImage src={`https://picsum.photos/seed/avatar-${tournament.id + 1}/800/800`} alt="Картинка турнира" width={1400} height={288} className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/60 to-zinc-950/20" />
          <div className="absolute inset-0 bg-gradient-to-r from-zinc-950/80 via-transparent to-transparent" />
          <div className="absolute bottom-0 left-0 right-0 max-w-screen-2xl mx-auto px-4 lg:px-8 xl:px-10 2xl:px-16 pb-6">
            <AppBreadcrumbs />
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <span className={`text-[10px] font-bold tracking-wider px-2 py-0.5 rounded-md border flex items-center gap-1 ${tournament.status}`}>
                {tournament.status === 'active' && <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />}
                {tournament.status}
              </span>
              <span className={`text-[10px] font-bold tracking-wider px-2 py-0.5 rounded-md border`}>
                Снукер
              </span>
              <span className="text-[10px] font-semibold tracking-wider text-zinc-500 uppercase bg-zinc-800/60 px-2 py-0.5 rounded-md border border-zinc-700/40">
                Открытый
              </span>
            </div>
            <h1 className="text-2xl md:text-3xl font-bold text-white leading-tight">{tournament.title}</h1>
          </div>
        </div>
      </div>
    </main>
  );
}
