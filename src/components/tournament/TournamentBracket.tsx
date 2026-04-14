"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { BracketMatch, BracketSlot, SingleEliminationBracket } from "@/types/bracket";
import { TournamentPlayer } from "@/types/tournament";
import { Tournament } from "@/types/tournament";

type Props = {
  bracket: SingleEliminationBracket;
  players: TournamentPlayer[];
  onWinnerChange?: (winnerId: number | null) => void;
  canEditResults?: boolean;
  tournament: Tournament;
};

function chunkPairs(matches: BracketMatch[]): BracketMatch[][] {
  const out: BracketMatch[][] = [];
  for (let i = 0; i < matches.length; i += 2) {
    out.push(matches.slice(i, i + 2));
  }
  return out;
}

function matchKey(roundIdx: number, matchIdx: number): string {
  return `${roundIdx}-${matchIdx}`;
}

function buildPlayerMap(players: TournamentPlayer[]): Map<number, TournamentPlayer> {
  return new Map(players.map((u) => [u.userId, u]));
}

function slotLabel(slot: BracketSlot, playerById: Map<number, TournamentPlayer>): string {
  switch (slot.kind) {
    case "bye":
      return "Пропуск";
    case "tbd":
      return "—";
    case "player": {
      const u = playerById.get(slot.playerId);
      if (!u) {
        return `Игрок #${slot.playerId}`;
      }
      const name = `${u.firstName} ${u.lastName}`.trim();
      return name.length > 0 ? name : `Игрок #${u.userId}`;
    }
  }
}

function isMatchPlayable(top: BracketSlot, bottom: BracketSlot): boolean {
  if (top.kind === "tbd" || bottom.kind === "tbd") {
    return false;
  }
  if (top.kind === "bye" && bottom.kind === "bye") {
    return false;
  }
  return true;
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

export default function TournamentBracket({tournament, bracket, players, onWinnerChange, canEditResults = true }: Props) {
  const playerById = buildPlayerMap(players);
  const roundCount = bracket.rounds.length;

  const [winnersByMatch, setWinnersByMatch] = useState<Record<string, number>>({});
  const [hoveredPlayerId, setHoveredPlayerId] = useState<number | null>(null);
  const hoverClearTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (hoverClearTimerRef.current !== null) {
        clearTimeout(hoverClearTimerRef.current);
      }
    };
  }, []);

  const scheduleHoverClear = useCallback(() => {
    if (hoverClearTimerRef.current !== null) {
      clearTimeout(hoverClearTimerRef.current);
    }
    hoverClearTimerRef.current = setTimeout(() => {
      setHoveredPlayerId(null);
      hoverClearTimerRef.current = null;
    }, 40);
  }, []);

  const setHoverPlayer = useCallback((uid: number) => {
    if (hoverClearTimerRef.current !== null) {
      clearTimeout(hoverClearTimerRef.current);
      hoverClearTimerRef.current = null;
    }
    setHoveredPlayerId(uid);
  }, []);

  const resolveSlot = useCallback(
    (roundIdx: number, matchIdx: number, side: "top" | "bottom"): BracketSlot => {
      if (roundIdx === 0) {
        const m = bracket.rounds[0].matches[matchIdx];
        return side === "top" ? m.top : m.bottom;
      }
      const childIdx = side === "top" ? 2 * matchIdx : 2 * matchIdx + 1;
      const w = winnersByMatch[matchKey(roundIdx - 1, childIdx)];
      if (w !== undefined) {
        return { kind: "player", playerId: w };
      }
      return { kind: "tbd" };
    },
    [bracket.rounds, winnersByMatch],
  );

  const setMatchWinner = useCallback(
    (roundIdx: number, matchIdx: number, playerId: number) => {
      setWinnersByMatch((prev) => {
        const next = { ...prev };
        let r = roundIdx;
        let m = matchIdx;
        while (r < roundCount - 1) {
          r += 1;
          m = Math.floor(m / 2);
          delete next[matchKey(r, m)];
        }
        next[matchKey(roundIdx, matchIdx)] = playerId;
        return next;
      });
    },
    [roundCount],
  );

  const handleParticipantClick = useCallback(
    (roundIdx: number, matchIdx: number, side: "top" | "bottom") => {
      if (!canEditResults || tournament.status !== "ongoing") {
        return;
      }
      const top = resolveSlot(roundIdx, matchIdx, "top");
      const bottom = resolveSlot(roundIdx, matchIdx, "bottom");
      const clicked = side === "top" ? top : bottom;
      if (clicked.kind !== "player" || !isMatchPlayable(top, bottom)) {
        return;
      }
      const okTop = top.kind === "player" && clicked.playerId === top.playerId;
      const okBottom = bottom.kind === "player" && clicked.playerId === bottom.playerId;
      if (!okTop && !okBottom) {
        return;
      }
      setMatchWinner(roundIdx, matchIdx, clicked.playerId);
    },
    [canEditResults, resolveSlot, setMatchWinner],
  );

  useEffect(() => {
    const finalRoundIdx = roundCount - 1;
    const finalWinner = winnersByMatch[matchKey(finalRoundIdx, 0)];
    onWinnerChange?.(finalWinner ?? null);
  }, [onWinnerChange, roundCount, winnersByMatch]);

  return (
    <div className="tournament-bracket">
      <div className="tournament-bracket__scroll">
        {bracket.rounds.map((round, roundIdx) => {
          const isLastRound = roundIdx === roundCount - 1;
          const pairs = chunkPairs(round.matches);
          let slotIndex = 0;
          const nextSlot = () => {
            slotIndex += 1;
            return slotIndex;
          };

          return (
            <div key={round.order} className="tournament-bracket__round">
              <h3 className="tournament-bracket__round-title">{round.title}</h3>
              <div className="tournament-bracket__matches">
                {pairs.map((pair, pairIdx) => {
                  const isSingle = pair.length === 1;
                  const connectOut = !isLastRound;

                  const pairClass = [
                    "tournament-bracket__pair",
                    connectOut ? "tournament-bracket__pair--connect-out" : "",
                    isSingle ? "tournament-bracket__pair--single" : "",
                  ]
                    .filter(Boolean)
                    .join(" ");

                  return (
                    <div key={`${round.order}-p-${pairIdx}`} className={pairClass}>
                      {pair.map((matchTemplate) => {
                        const matchIdx = matchTemplate.indexInRound;
                        const top = resolveSlot(roundIdx, matchIdx, "top");
                        const bottom = resolveSlot(roundIdx, matchIdx, "bottom");
                        const playable = isMatchPlayable(top, bottom);

                        const row = (side: "top" | "bottom") => {
                          const slot = side === "top" ? top : bottom;
                          const interactive = canEditResults && slot.kind === "player" && playable;
                          const uid = slot.kind === "player" ? slot.playerId : null;
                          const emphasis =
                            uid !== null && hoveredPlayerId !== null && hoveredPlayerId === uid;

                          return (
                            <div
                              key={side}
                              role={interactive ? "button" : undefined}
                              tabIndex={interactive ? 0 : -1}
                              className={playerRowClass(interactive, emphasis)}
                              onClick={
                                interactive
                                  ? () => handleParticipantClick(roundIdx, matchIdx, side)
                                  : undefined
                              }
                              onKeyDown={
                                interactive
                                  ? (e) => {
                                      if (e.key === "Enter" || e.key === " ") {
                                        e.preventDefault();
                                        handleParticipantClick(roundIdx, matchIdx, side);
                                      }
                                    }
                                  : undefined
                              }
                              onMouseEnter={
                                uid !== null ? () => setHoverPlayer(uid) : undefined
                              }
                              onMouseLeave={uid !== null ? scheduleHoverClear : undefined}
                            >
                              <span className="tournament-bracket__player-num">{nextSlot()}</span>
                              <span className="tournament-bracket__player-name">
                                {slotLabel(slot, playerById)}
                              </span>
                            </div>
                          );
                        };

                        return (
                          <div
                            key={`${round.order}-${matchIdx}`}
                            className="tournament-bracket__match-wrapper"
                          >
                            <div className="tournament-bracket__match">
                              {row("top")}
                              <div className="tournament-bracket__match-divider" aria-hidden="true" />
                              {row("bottom")}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
