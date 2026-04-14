"use client";

import { useMemo, useRef, useState } from "react";
import { Bracket, TournamentPlayer, Match } from "@/types/tournament";
import { Tournament } from "@/types/tournament";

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

export default function TournamentBracket({
  bracket,
  players,
}: Props) {
  const playerById = useMemo(() => buildPlayerMap(players), [players]);

  const [hoveredPlayerId, setHoveredPlayerId] = useState<number | null>(null);
  const hoverClearTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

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

  return (
    <div className="tournament-bracket">
      <div className="tournament-bracket__scroll">
        {bracket.rounds.map((round, roundIdx) => (
          <div key={round.round} className="tournament-bracket__round">
            <h3 className="tournament-bracket__round-title">
              {round.round}
            </h3>

            <div className="tournament-bracket__matches">
              {round.matches.map((match: Match, matchIdx: number) => {
                const p1 = match.player1Id;
                const p2 = match.player2Id;
                const winner = match.winnerId;

                return (
                  <div
                    key={`${roundIdx}-${matchIdx}`}
                    className="tournament-bracket__match-wrapper"
                  >
                    <div className="tournament-bracket__match">
                      <div
                        className={playerRowClass(false, hoveredPlayerId === p1)}
                        onMouseEnter={
                          p1 ? () => setHoverPlayer(p1) : undefined
                        }
                        onMouseLeave={scheduleHoverClear}
                      >
                        <span className="tournament-bracket__player-name">
                          {getPlayerName(p1, playerById)}
                        </span>
                      </div>

                      <div
                        className="tournament-bracket__match-divider"
                        aria-hidden="true"
                      />

                      <div
                        className={playerRowClass(false, hoveredPlayerId === p2)}
                        onMouseEnter={
                          p2 ? () => setHoverPlayer(p2) : undefined
                        }
                        onMouseLeave={scheduleHoverClear}
                      >
                        <span className="tournament-bracket__player-name">
                          {getPlayerName(p2, playerById)}
                        </span>
                      </div>

                      {winner && (
                        <div className="tournament-bracket__winner">
                          Победитель: {getPlayerName(winner, playerById)}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
