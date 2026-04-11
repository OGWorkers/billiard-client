"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { BracketMatch, BracketSlot, SingleEliminationBracket } from "@/types/bracket";
import type { User } from "@/types/user";

type Props = {
  bracket: SingleEliminationBracket;
  users: User[];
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

function buildUserMap(users: User[]): Map<number, User> {
  return new Map(users.map((u) => [u.id, u]));
}

function slotLabel(slot: BracketSlot, userById: Map<number, User>): string {
  switch (slot.kind) {
    case "bye":
      return "Пропуск";
    case "tbd":
      return "—";
    case "user": {
      const u = userById.get(slot.userId);
      if (!u) {
        return `Игрок #${slot.userId}`;
      }
      const name = `${u.firstName} ${u.lastName}`.trim();
      return name.length > 0 ? name : `Игрок #${u.id}`;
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

export default function TournamentBracket({ bracket, users }: Props) {
  const userById = buildUserMap(users);
  const roundCount = bracket.rounds.length;

  const [winnersByMatch, setWinnersByMatch] = useState<Record<string, number>>({});
  const [hoveredUserId, setHoveredUserId] = useState<number | null>(null);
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
      setHoveredUserId(null);
      hoverClearTimerRef.current = null;
    }, 40);
  }, []);

  const setHoverUser = useCallback((uid: number) => {
    if (hoverClearTimerRef.current !== null) {
      clearTimeout(hoverClearTimerRef.current);
      hoverClearTimerRef.current = null;
    }
    setHoveredUserId(uid);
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
        return { kind: "user", userId: w };
      }
      return { kind: "tbd" };
    },
    [bracket.rounds, winnersByMatch],
  );

  const setMatchWinner = useCallback(
    (roundIdx: number, matchIdx: number, userId: number) => {
      setWinnersByMatch((prev) => {
        const next = { ...prev };
        let r = roundIdx;
        let m = matchIdx;
        while (r < roundCount - 1) {
          r += 1;
          m = Math.floor(m / 2);
          delete next[matchKey(r, m)];
        }
        next[matchKey(roundIdx, matchIdx)] = userId;
        return next;
      });
    },
    [roundCount],
  );

  const handleParticipantClick = useCallback(
    (roundIdx: number, matchIdx: number, side: "top" | "bottom") => {
      const top = resolveSlot(roundIdx, matchIdx, "top");
      const bottom = resolveSlot(roundIdx, matchIdx, "bottom");
      const clicked = side === "top" ? top : bottom;
      if (clicked.kind !== "user" || !isMatchPlayable(top, bottom)) {
        return;
      }
      const okTop = top.kind === "user" && clicked.userId === top.userId;
      const okBottom = bottom.kind === "user" && clicked.userId === bottom.userId;
      if (!okTop && !okBottom) {
        return;
      }
      setMatchWinner(roundIdx, matchIdx, clicked.userId);
    },
    [resolveSlot, setMatchWinner],
  );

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
                          const interactive = slot.kind === "user" && playable;
                          const uid = slot.kind === "user" ? slot.userId : null;
                          const emphasis =
                            uid !== null && hoveredUserId !== null && hoveredUserId === uid;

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
                                uid !== null ? () => setHoverUser(uid) : undefined
                              }
                              onMouseLeave={uid !== null ? scheduleHoverClear : undefined}
                            >
                              <span className="tournament-bracket__player-num">{nextSlot()}</span>
                              <span className="tournament-bracket__player-name">
                                {slotLabel(slot, userById)}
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
