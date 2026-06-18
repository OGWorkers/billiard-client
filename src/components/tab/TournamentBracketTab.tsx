"use client";

import "../../styles/tab/bracket.css";
import type { Bracket, Tournament, TournamentPlayer } from "@/types/tournament";
import { Edit2Icon, PauseIcon, PlayIcon } from "lucide-react";
import IconButton from "../button/IconButton";
import PrimaryButton from "../button/PrimaryButton";
import SecondaryButton from "../button/SecondaryButton";
import Input from "../form/InputComponent";
import { matchService } from "@/services/matchService";
import { toast } from "sonner";
import { tournamentService } from "@/services/tournamentsService";
import { Match } from "@/types/match";
import { getUserErrorMessage } from "@/utils/userError";
import { bestOfMaxWinsPerPlayer, matchScoreMaxPerPlayer } from "@/utils/bracketScore";
import React, {
  Dispatch,
  SetStateAction,
  useEffect,
  useRef,
  useState,
} from "react";
import {
  Dialog,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "../ui/dialog";
import { DialogContent } from "../ui/dialog";
import DoubleEliminationBracket from "../tournament/DoubleEliminationBracket";

type Props = {
  tournament: Tournament;
  bracket: Bracket | null;
  setBracket: Dispatch<SetStateAction<Bracket | null>>;
  canEdit: boolean;
};

function formatCellText(p: TournamentPlayer | null): string {
  return p ? `${p.lastName} ${p.firstName}` : "";
}

const SEED_VARIANTS: Array<{ value: "strength" | "random" | "split"; label: string; hint: string }> = [
  { value: "strength", label: "По силе", hint: "Классический посев: сильные разведены по разным частям сетки" },
  { value: "random", label: "Случайный", hint: "Случайная жеребьёвка" },
  { value: "split", label: "Развод", hint: "Игроки одного города реже встречаются в начале" },
];

function bracketHasMatches(bracket: Bracket | null): boolean {
  if (!bracket) return false;
  const rounds = bracket.rounds ?? [];
  const winners = bracket.winnersRounds ?? [];
  return (
    rounds.some((round) => round.matches.length > 0) ||
    winners.some((round) => round.matches.length > 0)
  );
}

export function getRoundLabel(roundIndex: number, totalRounds: number): string {
  if (roundIndex === totalRounds - 1) return "ФИНАЛ";
  if (roundIndex === totalRounds - 2) return "ПОЛУФИНАЛ";
  return `Раунд ${roundIndex + 1}`;
}

type BracketMatchWrapperProps = {
  hasNextRound: boolean;
  matchIndex: number;
  gap: number;
  children: React.ReactNode;
  straight?: boolean;
  incoming?: boolean;
};

export function BracketMatchWrapper({
  hasNextRound,
  matchIndex,
  gap,
  children,
  straight = false,
  incoming = false,
}: BracketMatchWrapperProps) {
  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const wrapper = wrapperRef.current;
    if (!wrapper) return;

    const matchEl = wrapper.querySelector<HTMLElement>(".bracket-match");
    if (!matchEl) return;

    const update = () => {
      const h = matchEl.getBoundingClientRect().height;
      if (h > 0) {
        wrapper.style.setProperty(
          "--connector-half-vertical",
          `${(h + gap) / 2}px`,
        );
      }
    };

    const ro = new ResizeObserver(update);
    ro.observe(matchEl);
    update();

    return () => ro.disconnect();
  }, [gap]);

  const isTop = matchIndex % 2 === 0;

  return (
    <div
      ref={wrapperRef}
      className={[
        "bracket-match-wrapper",
        hasNextRound ? "bracket-match-wrapper--connect" : "",
        hasNextRound && straight ? "bracket-match-wrapper--straight" : "",
        incoming ? "bracket-match-wrapper--incoming" : "",
        isTop ? "bracket-match-wrapper--top" : "bracket-match-wrapper--bottom",
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {children}
    </div>
  );
}

type BracketRowProps = {
  player: TournamentPlayer | null;
  score: number;
  isLoser?: boolean;
  position: "top" | "bottom";
};

export function BracketRow({
  player,
  score,
  isLoser,
  position,
}: BracketRowProps) {
  return (
    <div className={`bracket-row ${isLoser ? "bracket-row--loser" : ""}`}>
      <span className="bracket-name">{player ? formatCellText(player) : "-"}</span>

      <div
        className={`bracket-score ${
          position === "top" ? "bracket-score--top" : "bracket-score--bottom"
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
  player1: TournamentPlayer | null;
  player2: TournamentPlayer | null;
  tournamentId: number;
  setBracket: Dispatch<SetStateAction<Bracket | null>>;
  matchesRule?: Bracket["matchesRule"];
  targetValue?: number;
  /** Матч за 3-е: не показывать старт/продолжение (Play), пока нет обоих игроков и матч ещё upcoming */
  gateThirdPlaceStart?: boolean;
};

export function MatchActions({
  canEdit,
  match,
  player1,
  player2,
  tournamentId,
  setBracket,
  matchesRule,
  targetValue,
  gateThirdPlaceStart,
}: MatchActionsProps) {
  const [isScoreModalOpen, setIsScoreModalOpen] = useState(false);
  const [score1, setScore1] = useState(String(match.score1 ?? 0));
  const [score2, setScore2] = useState(String(match.score2 ?? 0));
  const [isSavingScore, setIsSavingScore] = useState(false);

  if (!canEdit) return null;

  const bothParticipantsKnown =
    match.player1Id != null && match.player2Id != null;
  const thirdPlaceStartAllowed =
    !gateThirdPlaceStart ||
    bothParticipantsKnown ||
    match.status === "ongoing" ||
    match.status === "paused";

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

  const handleOpenScoreModal = () => {
    setScore1(String(match.score1 ?? 0));
    setScore2(String(match.score2 ?? 0));
    setIsScoreModalOpen(true);
  };

  const handleEditScore = async () => {
    const nextScore1 = Number(score1);
    const nextScore2 = Number(score2);
    const scoreCap = matchScoreMaxPerPlayer(matchesRule, targetValue);

    if (
      Number.isNaN(nextScore1) ||
      Number.isNaN(nextScore2) ||
      nextScore1 < 0 ||
      nextScore2 < 0
    ) {
      toast.error("Счет должен быть неотрицательным числом.");
      return;
    }

    if (
      scoreCap != null &&
      (nextScore1 > scoreCap || nextScore2 > scoreCap)
    ) {
      if (matchesRule === "best_of" && typeof targetValue === "number") {
        toast.error(
          `Серия BO${targetValue}: в счёте не больше ${scoreCap} побед у игрока (это не «до 3 побед», а серия из ${targetValue} партий).`,
        );
      } else {
        toast.error(`Для Race to счёт по победам не больше ${scoreCap}.`);
      }
      return;
    }

    setIsSavingScore(true);
    try {
      await matchService.update(match.id, {
        score1: nextScore1,
        score2: nextScore2,
      });
      await refreshBracket();
      setIsScoreModalOpen(false);
    } catch (error) {
      toast.error(
        getUserErrorMessage(
          error,
          "Не удалось сохранить счет. Проверьте значения и попробуйте снова.",
        ),
      );
    } finally {
      setIsSavingScore(false);
    }
  };

  const player1ScoreLabel = `Счет игрока ${formatCellText(player1) || "1"}`;
  const player2ScoreLabel = `Счет игрока ${formatCellText(player2) || "2"}`;

  return (
    <>
      <div className="bracket-actions">
        {match.status === "upcoming" && thirdPlaceStartAllowed && (
          <IconButton
            icon={PlayIcon}
            onClick={handleStart}
            className="action-start-button"
          />
        )}
        {match.status === "paused" && thirdPlaceStartAllowed && (
          <IconButton
            icon={PlayIcon}
            onClick={handleResume}
            className="action-start-button"
          />
        )}
        {match.status === "ongoing" && (
          <>
            <IconButton
              icon={Edit2Icon}
              onClick={handleOpenScoreModal}
              className="action-edit-button"
            />
            <IconButton
              icon={PauseIcon}
              onClick={handlePause}
              className="action-pause-button"
            />
          </>
        )}
      </div>
      <Dialog open={isScoreModalOpen} onOpenChange={setIsScoreModalOpen}>
        <DialogContent className="bracket-score-dialog">
          <DialogHeader>
            <DialogTitle>Результаты матча</DialogTitle>
            <DialogDescription className="bracket-score-dialog__description">
              {matchesRule === "best_of" && targetValue ? (
                <>
                  Серия до {targetValue} партий (BO{targetValue}). Для победы в матче нужно{" "}
                  {bestOfMaxWinsPerPlayer(targetValue)} побед в партиях — поэтому в счёте у каждого
                  не больше {bestOfMaxWinsPerPlayer(targetValue)} (это не формат «до 3 побед»).
                </>
              ) : matchesRule === "race_to" && targetValue ? (
                <>
                  Игра до {targetValue} побед: в счёте у игрока не больше {targetValue} побед.
                </>
              ) : (
                <>Введите количество побед у каждого игрока в матче.</>
              )}
            </DialogDescription>
          </DialogHeader>
          <form
            onSubmit={(event) => {
              event.preventDefault();
              void handleEditScore();
            }}
            className="bracket-score-dialog__form"
          >
            <Input
              label={player1ScoreLabel}
              type="number"
              value={score1}
              onChange={setScore1}
              disabled={isSavingScore}
              min={0}
              max={matchScoreMaxPerPlayer(matchesRule, targetValue)}
            />
            <Input
              label={player2ScoreLabel}
              type="number"
              value={score2}
              onChange={setScore2}
              disabled={isSavingScore}
              min={0}
              max={matchScoreMaxPerPlayer(matchesRule, targetValue)}
            />
          </form>
          <DialogFooter showCloseButton className="bracket-score-dialog__footer">
            <PrimaryButton
              text={isSavingScore ? "Сохранение..." : "Сохранить"}
              className="bracket-score-dialog__submit"
              onClick={() => void handleEditScore()}
              disabled={isSavingScore}
            />
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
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
  const bracketContainerRef = useRef<HTMLDivElement | null>(null);
  const pointerIdRef = useRef<number | null>(null);
  const isPanningRef = useRef(false);
  const startXRef = useRef(0);
  const startYRef = useRef(0);
  const scrollLeftRef = useRef(0);
  const scrollTopRef = useRef(0);
  const [isPanning, setIsPanning] = useState(false);

  const canManageBracket = canEdit && tournament.status === "upcoming";
  const [preview, setPreview] = useState<Bracket | null>(null);
  const [previewSlots, setPreviewSlots] = useState<number[] | null>(null);
  const [activeVariant, setActiveVariant] = useState<"strength" | "random" | "split" | null>(null);
  const [busy, setBusy] = useState(false);
  const dragSlotRef = useRef<number | null>(null);

  const view = preview ?? bracket;
  const isPreview = preview != null;

  const rounds = view?.rounds ?? [];
  const thirdPlaceMatches = view?.thirdPlace?.matches ?? [];

  const players = tournament.players ?? [];

  const generate = async (variant: "strength" | "random" | "split") => {
    setBusy(true);
    try {
      const res = await tournamentService.previewBracket(tournament.id, { variant });
      setPreview(res.bracket);
      setPreviewSlots(res.slots);
      setActiveVariant(variant);
    } catch (error) {
      toast.error(getUserErrorMessage(error, "Не удалось сгенерировать сетку."));
    } finally {
      setBusy(false);
    }
  };

  const previewBySlots = async (slots: number[]) => {
    setBusy(true);
    try {
      const res = await tournamentService.previewBracket(tournament.id, { slots });
      setPreview(res.bracket);
      setPreviewSlots(res.slots);
    } catch (error) {
      toast.error(getUserErrorMessage(error, "Не удалось обновить сетку."));
    } finally {
      setBusy(false);
    }
  };

  const handleSlotDrop = async (targetPos: number) => {
    const sourcePos = dragSlotRef.current;
    dragSlotRef.current = null;
    if (sourcePos == null || sourcePos === targetPos || !previewSlots) {
      return;
    }
    const next = [...previewSlots];
    [next[sourcePos], next[targetPos]] = [next[targetPos], next[sourcePos]];

    for (let i = 0; i + 1 < next.length; i += 2) {
      if (next[i] === 0 && next[i + 1] === 0) {
        toast.error("Нельзя оставить матч без игроков (bye против bye).");
        return;
      }
    }

    await previewBySlots(next);
  };

  const saveBracket = async () => {
    if (!previewSlots) return;
    setBusy(true);
    try {
      await tournamentService.saveBracket(tournament.id, previewSlots);
      const fresh = await tournamentService.getBracket(tournament.id);
      setBracket(fresh);
      setPreview(null);
      setPreviewSlots(null);
      setActiveVariant(null);
      toast.success("Сетка сохранена.");
    } catch (error) {
      toast.error(getUserErrorMessage(error, "Не удалось сохранить сетку."));
    } finally {
      setBusy(false);
    }
  };

  const cancelPreview = () => {
    setPreview(null);
    setPreviewSlots(null);
    setActiveVariant(null);
  };

  const isInteractiveTarget = (target: EventTarget | null): boolean => {
    if (!(target instanceof Element)) return false;
    return Boolean(
      target.closest(
        "button, input, textarea, select, a, label, [role='button'], [data-no-pan='true']",
      ),
    );
  };

  const handlePointerDown: React.PointerEventHandler<HTMLDivElement> = (
    event,
  ) => {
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

  const handlePointerMove: React.PointerEventHandler<HTMLDivElement> = (
    event,
  ) => {
    if (!isPanningRef.current) return;
    const container = bracketContainerRef.current;
    if (!container) return;

    const deltaX = event.clientX - startXRef.current;
    const deltaY = event.clientY - startYRef.current;

    container.scrollLeft = scrollLeftRef.current - deltaX;
    container.scrollTop = scrollTopRef.current - deltaY;
  };

  const stopPanning = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!isPanningRef.current) return;

    const container = bracketContainerRef.current;
    if (
      container &&
      pointerIdRef.current !== null &&
      container.hasPointerCapture(pointerIdRef.current)
    ) {
      container.releasePointerCapture(pointerIdRef.current);
    }

    isPanningRef.current = false;
    pointerIdRef.current = null;
    setIsPanning(false);
    event.preventDefault();
  };

  const getPlayer = (id: number | null) => {
    if (!id) return null;
    return players.find((p) => p.userId === id) ?? null;
  };

  if (!bracketHasMatches(view)) {
    if (canManageBracket) {
      return (
        <div className="bracket-generate">
          <p className="bracket-generate__title">Сетка ещё не сгенерирована</p>
          <p className="bracket-generate__hint">
            Выберите вариант посева — появится превью. Игроков можно поменять
            местами перетаскиванием, затем сохранить.
          </p>
          <div className="bracket-generate__variants">
            {SEED_VARIANTS.map((v) => (
              <PrimaryButton
                key={v.value}
                text={v.label}
                onClick={() => void generate(v.value)}
                disabled={busy}
              />
            ))}
          </div>
        </div>
      );
    }
    return <div className="bracket-empty">Скоро появится сетка</div>;
  }

  const isLoser = (match: Match, playerId: number | null) => {
    if (!match.winnerId || !playerId) return false;
    return match.winnerId !== playerId;
  };

  const renderSlot = (
    player: TournamentPlayer | null,
    score: number,
    position: "top" | "bottom",
    loser: boolean,
    slotPos: number | null,
  ) => {
    const row = (
      <BracketRow player={player} score={score} position={position} isLoser={loser} />
    );
    if (slotPos == null) return row;
    return (
      <div
        className={`bracket-drag-slot ${player ? "" : "bracket-drag-slot--empty"}`}
        data-no-pan="true"
        draggable={player != null}
        onDragStart={() => {
          dragSlotRef.current = slotPos;
        }}
        onDragOver={(event) => event.preventDefault()}
        onDrop={() => void handleSlotDrop(slotPos)}
      >
        {row}
      </div>
    );
  };

  const toolbar = canManageBracket ? (
    <div className="bracket-toolbar">
      <div className="bracket-toolbar__variants">
        {SEED_VARIANTS.map((v) => (
          <button
            key={v.value}
            type="button"
            className={`bracket-toolbar__variant ${activeVariant === v.value ? "bracket-toolbar__variant--active" : ""}`}
            onClick={() => void generate(v.value)}
            disabled={busy}
            title={v.hint}
          >
            {v.label}
          </button>
        ))}
      </div>
      {isPreview ? (
        <div className="bracket-toolbar__actions">
          <span className="bracket-toolbar__status">Превью — не сохранено</span>
          <SecondaryButton text="Отмена" onClick={cancelPreview} />
          <PrimaryButton
            text={busy ? "Сохранение…" : "Сохранить сетку"}
            onClick={() => void saveBracket()}
            disabled={busy}
          />
        </div>
      ) : (
        <span className="bracket-toolbar__status">
          Сохранённая сетка. Выберите вариант, чтобы пересоздать.
        </span>
      )}
    </div>
  ) : null;

  if (view?.type === "double_elimination") {
    return (
      <DoubleEliminationBracket
        tournament={tournament}
        bracket={view}
        setBracket={setBracket}
        canEdit={canEdit}
        toolbar={toolbar}
        renderSlot={renderSlot}
        editableFirstRound={isPreview}
      />
    );
  }

  let displayMatchNumber = 1;

  return (
    <div className="bracket">
      {toolbar}
      <div
        ref={bracketContainerRef}
        className={`bracket-container ${isPanning ? "bracket-container--panning" : ""}`}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={stopPanning}
        onPointerCancel={stopPanning}
      >
        <div className="bracket-main">
          {rounds.map((round, roundIndex) => (
            <div
              key={round.round}
              className="bracket-round"
              style={{
                ["--round-match-gap" as string]: `${(BASE_MATCH_HEIGHT + BASE_MATCH_GAP) * 2 ** roundIndex - BASE_MATCH_HEIGHT}px`,
                ["--round-offset" as string]: `${((BASE_MATCH_HEIGHT + BASE_MATCH_GAP) * 2 ** roundIndex - BASE_MATCH_HEIGHT) / 2}px`,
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
                  const hasNextRound =
                    roundIndex < rounds.length - 1 &&
                    !!match.nextMatchId &&
                    round.matches.length > 1;

                  return (
                    <BracketMatchWrapper
                      key={match.id}
                      hasNextRound={hasNextRound}
                      matchIndex={matchIndex}
                      gap={
                        (BASE_MATCH_HEIGHT + BASE_MATCH_GAP) * 2 ** roundIndex -
                        BASE_MATCH_HEIGHT
                      }
                    >
                      <span className="bracket-match-number">
                        {displayMatchNumber++}
                      </span>
                      <div
                        className={`bracket-match bracket-match--${match.status} flex row`}
                      >
                        <div className="flex col w-100 overflow-hidden">
                          {renderSlot(
                            p1,
                            match.score1 ?? 0,
                            "top",
                            isLoser(match, p1?.userId ?? null),
                            isPreview && roundIndex === 0 ? matchIndex * 2 : null,
                          )}

                          {renderSlot(
                            p2,
                            match.score2 ?? 0,
                            "bottom",
                            isLoser(match, p2?.userId ?? null),
                            isPreview && roundIndex === 0 ? matchIndex * 2 + 1 : null,
                          )}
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
                    <span className="bracket-match-number">
                      {displayMatchNumber++}
                    </span>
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
                          gateThirdPlaceStart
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
