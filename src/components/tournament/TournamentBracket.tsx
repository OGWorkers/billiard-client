"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Bracket, TournamentPlayer, Tournament } from "@/types/tournament";
import { Match } from "@/types/match";

type Props = {
  bracket: Bracket;
  players: TournamentPlayer[];
  onWinnerChange?: (winnerId: number | null) => void;
  canEditResults?: boolean;
  tournament: Tournament;
};

function buildPlayerMap(players: TournamentPlayer[]) {
  return new Map(players.map((u) => [u.userId, u]));
}

function getPlayerName(
  id: number | null | undefined,
  map: Map<number, TournamentPlayer>
) {
  if (!id) return "—";

  const p = map.get(id);
  if (!p) return `Игрок #${id}`;

  return `${p.firstName} ${p.lastName}`.trim();
}

function playerRowClass(interactive: boolean, emphasis: boolean): string {
  return [
    "tournament-bracket__player",
    interactive ? "tournament-bracket__player--interactive" : "",
    emphasis ? "tournament-bracket__player--emphasis" : "",
  ]
    .filter(Boolean)
    .join(" ");
}

function getRoundTitle(index: number, totalRounds: number, matchCount: number) {
  if (index === totalRounds - 1) return "Финал";

  if (index === totalRounds - 2) return "Полуфинал";

  if (matchCount === 1) return "Финал";
  if (matchCount === 2) return "Полуфинал";
  if (matchCount === 4) return "1/4 финала";
  if (matchCount === 8) return "1/8 финала";
  if (matchCount === 16) return "1/16 финала";

  return `Раунд ${index + 1}`;
}

export default function TournamentBracket({
  bracket,
  players,
  onWinnerChange,
  canEditResults = true,
}: Props) {
  const playerById = useMemo(() => buildPlayerMap(players), [players]);

  const [localBracket, setLocalBracket] = useState<Bracket>(bracket);
  const [hoveredPlayerId, setHoveredPlayerId] = useState<number | null>(null);

  const hoverClearTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    setLocalBracket(bracket);
  }, [bracket]);

  const scheduleHoverClear = () => {
    if (hoverClearTimerRef.current) {
      clearTimeout(hoverClearTimerRef.current);
    }

    hoverClearTimerRef.current = setTimeout(() => {
      setHoveredPlayerId(null);
      hoverClearTimerRef.current = null;
    }, 50);
  };

  const setHoverPlayer = (id: number) => {
    if (hoverClearTimerRef.current) {
      clearTimeout(hoverClearTimerRef.current);
      hoverClearTimerRef.current = null;
    }
    setHoveredPlayerId(id);
  };

  function handleSelectWinner(matchId: number, playerId: number) {
    if (!canEditResults) return;
  
    setLocalBracket((prev) => {
      const updated = structuredClone(prev);
  
      let targetMatch: Match | null = null;
      let targetRoundIndex = -1;
      let targetMatchIndex = -1;
  
      for (let r = 0; r < updated.rounds.length; r++) {
        const round = updated.rounds[r];
  
        const mIndex = round.matches.findIndex((m) => m.id === matchId);
        if (mIndex !== -1) {
          targetMatch = round.matches[mIndex];
          targetRoundIndex = r;
          targetMatchIndex = mIndex;
          break;
        }
      }
  
      if (!targetMatch) return prev;
  
      for (let r = targetRoundIndex + 1; r < updated.rounds.length; r++) {
        for (const m of updated.rounds[r].matches) {
          if (m.player1Id === playerId) m.player1Id = null;
          if (m.player2Id === playerId) m.player2Id = null;
          if (m.winnerId === playerId) m.winnerId = null;
        }
      }
  
      targetMatch.winnerId = playerId;
  
      const nextRound = updated.rounds[targetRoundIndex + 1];
  
      if (nextRound) {
        const nextMatchIndex = Math.floor(targetMatchIndex / 2);
        const nextMatch = nextRound.matches[nextMatchIndex];
  
        if (nextMatch) {
          const isFirstSlot = targetMatchIndex % 2 === 0;
          if (isFirstSlot) {
            nextMatch.player1Id = playerId;
          } else {
            nextMatch.player2Id = playerId;
          }
        }
      }
  
      return updated;
    });
  }

  const finalWinner = useMemo(() => {
    const lastRound = localBracket.rounds.at(-1);
    const lastMatch = lastRound?.matches.at(0);
    return lastMatch?.winnerId ?? null;
  }, [localBracket]);

  useEffect(() => {
    onWinnerChange?.(finalWinner);
  }, [finalWinner, onWinnerChange]);

  return (
    <div className="tournament-bracket">
      <div className="tournament-bracket__scroll">
        {localBracket.rounds.map((round, roundIdx) => (
          <div key={roundIdx} className="tournament-bracket__round">
            
            <h3 className="tournament-bracket__round-title">
              {getRoundTitle(
                roundIdx,
                localBracket.rounds.length,
                round.matches.length
              )}
            </h3>

            <div className="tournament-bracket__matches">
              {Array.from({ length: Math.ceil(round.matches.length / 2) }).map(
                (_, pairIndex) => {
                  const start = pairIndex * 2;
                  const pairMatches = round.matches.slice(start, start + 2);
                  const isSingle = pairMatches.length === 1;
                  const hasNextRound = roundIdx < localBracket.rounds.length - 1;

                  return (
                    <div
                      key={pairIndex}
                      className={[
                        "tournament-bracket__pair",
                        hasNextRound ? "tournament-bracket__pair--connect-out" : "",
                        isSingle ? "tournament-bracket__pair--single" : "",
                      ]
                        .filter(Boolean)
                        .join(" ")}
                    >
                      {pairMatches.map((match: Match) => {
                        const p1 = match.player1Id;
                        const p2 = match.player2Id;

                        return (
                          <div
                            key={match.id}
                            className="tournament-bracket__match-wrapper"
                          >
                            <div className="tournament-bracket__match">

                              {/* PLAYER 1 */}
                              <div
                                className={playerRowClass(
                                  canEditResults && !!p1,
                                  hoveredPlayerId === p1
                                )}
                                onMouseEnter={p1 ? () => setHoverPlayer(p1) : undefined}
                                onMouseLeave={scheduleHoverClear}
                                onClick={() => p1 && handleSelectWinner(match.id, p1)}
                              >
                                <span className="tournament-bracket__player-name">
                                  {getPlayerName(p1, playerById)}
                                </span>
                              </div>

                              <div className="tournament-bracket__match-divider" />

                              {/* PLAYER 2 */}
                              <div
                                className={playerRowClass(
                                  canEditResults && !!p2,
                                  hoveredPlayerId === p2
                                )}
                                onMouseEnter={p2 ? () => setHoverPlayer(p2) : undefined}
                                onMouseLeave={scheduleHoverClear}
                                onClick={() => p2 && handleSelectWinner(match.id, p2)}
                              >
                                <span className="tournament-bracket__player-name">
                                  {getPlayerName(p2, playerById)}
                                </span>
                              </div>

                            </div>
                          </div>
                        );
                      })}
                    </div>
                  );
                }
              )}
            </div>

          </div>
        ))}
      </div>
    </div>
  );
}