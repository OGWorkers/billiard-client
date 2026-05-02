import { Match } from "@/types/match";
import { Bracket, Tournament } from "@/types/tournament";
import React, { Dispatch, SetStateAction, useRef, useState } from "react";
import {
  BracketRow,
  BracketMatchWrapper,
  MatchActions,
} from "../tab/TournamentBracketTab";

function getLosersRoundTitle(index: number, totalRounds: number): string {
  if (index === totalRounds - 1) return "Финал нижней сетки";
  return `Раунд ${index + 1} нижней сетки`;
}

function getWinnersRoundTitle(
  index: number,
  totalRounds: number,
  matchCount: number,
): string {
  if (index === totalRounds - 1) return "Финал верхней сетки";
  if (index === totalRounds - 2) return "Полуфинал верхней сетки";
  if (matchCount === 2) return "1/4 финала";
  if (matchCount === 4) return "1/4 финала";
  if (matchCount === 8) return "1/8 финала";
  if (matchCount === 16) return "1/16 финала";
  return `Раунд ${index + 1}`;
}

type Props = {
  tournament: Tournament;
  bracket: Bracket | null;
  setBracket: Dispatch<SetStateAction<Bracket | null>>;
  canEdit: boolean;
};

export default function DoubleEliminationBracket({
  tournament,
  bracket,
  setBracket,
  canEdit,
}: Props) {
  const BASE_MATCH_HEIGHT = 74;
  const BASE_MATCH_GAP = 18;
  const canManageMatches = canEdit && tournament.status === "ongoing";

  const bracketContainerRef = useRef<HTMLDivElement | null>(null);
  const pointerIdRef = useRef<number | null>(null);
  const isPanningRef = useRef(false);
  const startXRef = useRef(0);
  const startYRef = useRef(0);
  const scrollLeftRef = useRef(0);
  const scrollTopRef = useRef(0);
  const [isPanning, setIsPanning] = useState(false);

  const isInteractiveTarget = (target: EventTarget | null): boolean => {
    if (!(target instanceof HTMLElement)) return false;
    return Boolean(
      target.closest(
        "button, input, textarea, select, a, label, [role='button'], [data-no-pan='true']",
      ),
    );
  };

  const handlePointerDown: React.PointerEventHandler<HTMLDivElement> = (event) => {
    if (event.button !== 0) return;
    if (isInteractiveTarget(event.target)) return;
    const container = bracketContainerRef.current;
    if (!container) return;
    isPanningRef.current = true;
    pointerIdRef.current = event.pointerId;
    startXRef.current = event.clientX;
    startYRef.current = event.clientY;
    scrollLeftRef.current = container.scrollLeft;
    scrollTopRef.current = container.scrollTop;
    setIsPanning(true);
    container.setPointerCapture(event.pointerId);
    event.preventDefault();
  };

  const handlePointerMove: React.PointerEventHandler<HTMLDivElement> = (event) => {
    if (!isPanningRef.current) return;
    const container = bracketContainerRef.current;
    if (!container) return;
    container.scrollLeft = scrollLeftRef.current - (event.clientX - startXRef.current);
    container.scrollTop = scrollTopRef.current - (event.clientY - startYRef.current);
  };

  const stopPanning = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!isPanningRef.current) return;
    const container = bracketContainerRef.current;
    if (container && pointerIdRef.current !== null && container.hasPointerCapture(pointerIdRef.current)) {
      container.releasePointerCapture(pointerIdRef.current);
    }
    isPanningRef.current = false;
    pointerIdRef.current = null;
    setIsPanning(false);
    event.preventDefault();
  };

  const players = tournament.players ?? [];

  const winnersRounds = bracket?.winnersRounds ?? [];
  const losersRounds = bracket?.losersRounds ?? [];
  const grandFinal = bracket?.grandFinal ?? bracket?.final ?? null;
  const grandFinalReset = bracket?.grandFinalReset ?? null;
  const finalRoundIndex = winnersRounds.length;
  const getRoundSpacing = (
    rounds: Array<{ matches: Match[] }>,
    roundIndex: number,
  ) => {
    const lastNonSingleRoundIndex = rounds
      .slice(0, roundIndex)
      .reduce((lastIndex, round, index) => {
        if (round.matches.length > 1) return index;
        return lastIndex;
      }, -1);

    const gapIndex =
      lastNonSingleRoundIndex === -1
        ? roundIndex
        : lastNonSingleRoundIndex + 1;

    const matchGap =
      (BASE_MATCH_HEIGHT + BASE_MATCH_GAP) * 2 ** gapIndex -
      BASE_MATCH_HEIGHT;

    return {
      matchGap,
      roundOffset: matchGap / 2,
    };
  };

  const {
    matchGap: finalMatchGap,
    roundOffset: finalRoundOffset,
  } = getRoundSpacing(winnersRounds, finalRoundIndex);

  let displayMatchNumber = 1;

  const getPlayer = (id: number | null) => {
    if (!id) return null;
    return players.find((p) => p.userId === id) ?? null;
  };

  const isLoser = (match: Match, playerId: number | null) => {
    if (!match.winnerId || !playerId) return false;
    return match.winnerId !== playerId;
  };

  const renderMatch = (
    match: Match,
    matchIndex: number,
    hasNextRound: boolean,
    gap: number = BASE_MATCH_GAP,
  ) => {
    const p1 = getPlayer(match.player1Id);
    const p2 = getPlayer(match.player2Id);

    return (
      <BracketMatchWrapper
        key={match.id}
        hasNextRound={hasNextRound}
        matchIndex={matchIndex}
        gap={gap}
      >
        <span className="bracket-match-number">{displayMatchNumber++}</span>
        <div
          className={`bracket-match bracket-match--${match.status} flex row`}
        >
          <div className="flex col w-100">
            <BracketRow
              player={p1}
              score={match.score1 ?? 0}
              position="top"
              isLoser={isLoser(match, p1?.userId ?? null)}
            />
            <BracketRow
              player={p2}
              score={match.score2 ?? 0}
              position="bottom"
              isLoser={isLoser(match, p2?.userId ?? null)}
            />
            <MatchActions
              canEdit={canManageMatches}
              match={match}
              player1={p1}
              player2={p2}
              tournamentId={tournament.id}
              setBracket={setBracket}
              matchesRule={bracket?.matchesRule}
              targetValue={bracket?.targetValue}
            />
          </div>
        </div>
      </BracketMatchWrapper>
    );
  };

  return (
    <div className="bracket bracket--column">
      <div
        ref={bracketContainerRef}
        className={`bracket-container ${isPanning ? "bracket-container--panning" : ""}`}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={stopPanning}
        onPointerCancel={stopPanning}
      >
      {/* Winners bracket */}
      <div className="bracket-section-divider">
        <span className="bracket-section-divider__label text-zinc-500">
          Верхняя сетка
        </span>
      </div>
      <div className="bracket-main">
        {winnersRounds.map((round, roundIndex) => {
          const { matchGap, roundOffset } = getRoundSpacing(
            winnersRounds,
            roundIndex,
          );
          return (
            <div
              key={round.round}
              className="bracket-round"
              style={{
                ["--round-match-gap" as string]: `${matchGap}px`,
                ["--round-offset" as string]: `${roundOffset}px`,
              }}
            >
              <div className="mb-3 text-center">
                <span className="text-xs font-semibold uppercase text-zinc-500">
                  {getWinnersRoundTitle(
                    roundIndex,
                    winnersRounds.length,
                    round.matches.length,
                  )}
                </span>
              </div>
              <div className="bracket-round__matches">
                {round.matches.map((match, matchIndex) =>
                  renderMatch(
                    match,
                    matchIndex,
                    roundIndex < winnersRounds.length - 1 &&
                      !!match.nextMatchId &&
                      round.matches.length > 1,
                    matchGap,
                  ),
                )}
              </div>
            </div>
          );
        })}
        {/* Grand final */}
        {grandFinal && (
          <div
            key={grandFinal.id}
            className="bracket-round"
            style={{
              ["--round-match-gap" as string]: `${finalMatchGap}px`,
              ["--round-offset" as string]: `${finalRoundOffset}px`,
            }}
          >
            <div className="mb-3 text-center">
              <span className="text-xs font-semibold uppercase text-zinc-500">
                Гранд-финал
              </span>
            </div>
            <div className="bracket-round__matches">
              {renderMatch(grandFinal, 0, false, finalMatchGap)}
            </div>
          </div>
        )}
        {/* Grand final reset */}
        {grandFinalReset && (
          <div
            key={grandFinalReset.id}
            className="bracket-round"
            style={{
              ["--round-match-gap" as string]: `${finalMatchGap}px`,
              ["--round-offset" as string]: `${finalRoundOffset}px`,
            }}
          >
            <div className="mb-3 text-center">
              <span className="text-xs font-semibold uppercase text-zinc-500">
                Гранд-финал (Reset)
              </span>
            </div>
            <div className="bracket-round__matches">
              {renderMatch(grandFinalReset, 0, false, finalMatchGap)}
            </div>
          </div>
        )}
      </div>

      {/* Losers bracket */}
      {losersRounds.length > 0 && (
        <>
          <div className="bracket-section-divider">
            <span className="bracket-section-divider__label text-zinc-500">
              Нижняя сетка
            </span>
          </div>
          <div className="bracket-main">
            {losersRounds.map((round, roundIndex) => {
              const { matchGap, roundOffset } = getRoundSpacing(
                losersRounds,
                roundIndex,
              );
              return (
                <div
                  key={round.round}
                  className="bracket-round"
                  style={{
                    ["--round-match-gap" as string]: `${matchGap}px`,
                    ["--round-offset" as string]: `${roundOffset}px`,
                  }}
                >
                  <div className="mb-3 text-center">
                    <span className="text-xs font-semibold uppercase text-zinc-500">
                      {getLosersRoundTitle(roundIndex, losersRounds.length)}
                    </span>
                  </div>
                  <div className="bracket-round__matches">
                    {round.matches.map((match, matchIndex) =>
                      renderMatch(
                        match,
                        matchIndex,
                        roundIndex < losersRounds.length - 1 &&
                          !!match.nextMatchId &&
                          round.matches.length > 1,
                        matchGap,
                      ),
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}
      </div>
    </div>
  );
}
