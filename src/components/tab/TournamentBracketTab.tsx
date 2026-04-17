"use client";



import "../../styles/tab/bracket.css"
import type { Bracket, Tournament, TournamentPlayer } from "@/types/tournament";
import { Edit2Icon, PauseIcon, PlayIcon } from "lucide-react";
import IconButton from "../button/IconButton";
import { matchService } from "@/services/matchService";
import { tournamentService } from "@/services/tournamentsService";
import { Match } from "@/types/match";
import { Dispatch, SetStateAction } from "react";


type Props = {
  tournament: Tournament;
  bracket: Bracket | null;
  setBracket: Dispatch<SetStateAction<Bracket | null>>
  canEdit: boolean;
};

function formatCellText(p: TournamentPlayer | null, slot: number): string {
  return p ? `${p.lastName} ${p.firstName}` : ""
}

function getRoundLabel(roundIndex: number, totalRounds: number): string {
  if (roundIndex === totalRounds - 1) return "ФИНАЛ";
  if (roundIndex === totalRounds - 2) return "ПОЛУФИНАЛ";
  return `Раунд ${roundIndex + 1}`;
}


type BracketRowProps = {
  player: TournamentPlayer | null;
  score: number;
  slot: number;
  isLoser?: boolean;
  position: "top" | "bottom";
};

export function BracketRow({ player, score, slot, isLoser, position, }: BracketRowProps) {
  return (
    <div className={`bracket-row ${isLoser ? "bracket-row--loser" : ""}`}>
      <span className="bracket-name">
        {formatCellText(player, slot)}
      </span>

      <div
        className={`bracket-score ${position === "top"
          ? "bracket-score--top"
          : "bracket-score--bottom"
          }`}
      >
        {score ?? 0}
      </div>
    </div>
  );
}

type MatchActionsProps = {
  canEdit: boolean;
  match: Match;
  tournamentId: number;
  setBracket: Dispatch<SetStateAction<Bracket | null>>;
};

function MatchActions({ canEdit, match, tournamentId, setBracket }: MatchActionsProps) {
  if (!canEdit) return null;

  const refreshBracket = async () => {
    const updatedBracket = await tournamentService.getBracket(tournamentId);
    setBracket(updatedBracket);
  };

  const handleStart = async () => {
    await matchService.start(match.id);
    await refreshBracket();
  };

  const handlePause = async () => {
    await matchService.pause(match.id);
    await refreshBracket();
  };

  const handleResume = async () => {
    await matchService.resume(match.id);
    await refreshBracket();
  };

  const handleEditScore = async () => {
    const score1 = Number(prompt("Score 1"));
    const score2 = Number(prompt("Score 2"));

    if (Number.isNaN(score1) || Number.isNaN(score2)) return;

    await matchService.update(match.id, {
      score1,
      score2,
    });
    await refreshBracket();
  };
  return (
    <div className="bracket-actions">
      {match.status === "upcoming" && (<IconButton icon={PlayIcon} onClick={handleStart} />)}
      {match.status === "paused" && (<IconButton icon={PlayIcon} onClick={handleResume} />)}
      {match.status === "ongoing" && (
        <>
          <IconButton icon={PauseIcon} onClick={handlePause} />
          <IconButton icon={Edit2Icon} onClick={handleEditScore} />
        </>)
      }
    </div>
  );
}


export default function TournamentBracketTab({
  tournament,
  bracket,
  setBracket,
  canEdit,
}: Props) {
  const BASE_MATCH_HEIGHT = 74;
  const BASE_MATCH_GAP = 18;
  const canManageMatches = canEdit && tournament.status === "ongoing";

  const rounds = bracket?.rounds ?? [];
  const thirdPlaceMatches = bracket?.thirdPlace?.matches ?? [];

  const players = tournament.players ?? [];

  const getPlayer = (id: number | null) => {
    if (!id) return null;
    return players.find((p) => p.userId === id) ?? null;
  };

  if (rounds.length === 0) {
    return <div className="bracket-empty">Нет данных для сетки</div>;
  }

  const isLoser = (match: Match, playerId: number | null) => {
    if (!match.winnerId || !playerId) return false;
    return match.winnerId !== playerId;
  };

  let displayMatchNumber = 1;

  return (
    <div className="bracket">
      <div className="bracket-container">
        <div className="bracket-main">
          {rounds.map((round, roundIndex) => (
            <div
              key={round.round}
              className="bracket-round"
              style={{
                ["--round-match-gap" as string]: `${(BASE_MATCH_HEIGHT + BASE_MATCH_GAP) * (2 ** roundIndex) - BASE_MATCH_HEIGHT}px`,
                ["--round-offset" as string]: `${((BASE_MATCH_HEIGHT + BASE_MATCH_GAP) * (2 ** roundIndex) - BASE_MATCH_HEIGHT) / 2}px`,
              }}
            >
              <div className="mb-3 text-center">
                <span className="text-xs font-semibold uppercase text-zinc-500">
                  {getRoundLabel(roundIndex, rounds.length)}
                </span>
              </div>

              <div className="bracket-round__matches">
                {round.matches.map((match, matchIndex) => {
                  const p1 = getPlayer(match.player1Id);
                  const p2 = getPlayer(match.player2Id);
                  const hasNextRound = roundIndex < rounds.length - 1 && !!match.nextMatchId;

                  return (
                    <div
                      key={match.id}
                      className={`bracket-match-wrapper ${hasNextRound ? "bracket-match-wrapper--connect" : ""} ${matchIndex % 2 === 0 ? "bracket-match-wrapper--top" : "bracket-match-wrapper--bottom"}`}
                    >
                      <span className="bracket-match-number">{displayMatchNumber++}</span>
                      <div className={`bracket-match bracket-match--${match.status} flex row`}>
                        <div className="flex col w-100">
                          <BracketRow
                            player={p1}
                            score={match.score1 ?? 0}
                            slot={1}
                            position="top"
                            isLoser={isLoser(match, p1?.userId ?? null)}
                          />

                          <BracketRow
                            player={p2}
                            score={match.score2 ?? 0}
                            slot={2}
                            position="bottom"
                            isLoser={isLoser(match, p2?.userId ?? null)}
                          />
                          <MatchActions
                            canEdit={canManageMatches}
                            match={match}
                            tournamentId={tournament.id}
                            setBracket={setBracket}
                          />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
        {thirdPlaceMatches.length > 0 && (
          <div className="bracket-third-place-wrap">
            <div className="bracket-third-place">
              <div className="bracket-third-place__title">Матч за 3 место</div>
              {thirdPlaceMatches.map((match) => {
                const p1 = getPlayer(match.player1Id);
                const p2 = getPlayer(match.player2Id);

                return (
                  <div key={match.id} className="bracket-match-wrapper">
                    <span className="bracket-match-number">{displayMatchNumber++}</span>
                    <div className={`bracket-match bracket-match--${match.status} flex row`}>
                      <div className="flex col w-100">
                        <BracketRow
                          player={p1}
                          score={match.score1 ?? 0}
                          slot={1}
                          position="top"
                          isLoser={isLoser(match, p1?.userId ?? null)}
                        />

                        <BracketRow
                          player={p2}
                          score={match.score2 ?? 0}
                          slot={2}
                          position="bottom"
                          isLoser={isLoser(match, p2?.userId ?? null)}
                        />
                        <MatchActions
                          canEdit={canManageMatches}
                          match={match}
                          tournamentId={tournament.id}
                          setBracket={setBracket}
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
