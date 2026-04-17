import type { User } from "@/types/user";
import {
  SINGLE_ELIMINATION_MAX_PARTICIPANTS,
  type BracketMatch,
  type BracketRound,
  type SingleEliminationBracket,
} from "@/types/bracket";
import { TournamentPlayer } from "@/types/tournament";

function nextPowerOfTwo(n: number): number {
  if (n <= 1) {
    return 2;
  }
  let p = 1;
  while (p < n) {
    p <<= 1;
  }
  return p;
}

function totalRoundsForBracketSize(bracketSize: number): number {
  return Math.log2(bracketSize);
}

function playersAtRoundStart(bracketSize: number, roundIndex: number): number {
  return bracketSize >> roundIndex;
}

function roundTitle(bracketSize: number, roundIndex: number): string {
  const players = playersAtRoundStart(bracketSize, roundIndex);
  if (players <= 2) {
    return "Финал";
  }
  if (players === 4) {
    return "Полуфинал";
  }
  if (players === 8) {
    return bracketSize === 8 ? "1/8 финала" : "Четвертьфинал";
  }
  if (players >= 16 && (players & (players - 1)) === 0) {
    return `1/${players / 2} финала`;
  }
  return `Раунд ${roundIndex + 1}`;
}

/** Детерминированный PRNG для жеребьёвки по id турнира */
function mulberry32(seed: number) {
  return function () {
    let t = (seed += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function seededShuffle<T>(items: T[], seed: number): T[] {
  const arr = [...items];
  const rand = mulberry32(seed);
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function slotFromUser(u: TournamentPlayer | null): BracketMatch["top"] {
  if (u === null) {
    return { kind: "bye" };
  }
  return { kind: "player", playerId: u.userId };
}

function placeholderMatch(indexInRound: number): BracketMatch {
  return {
    indexInRound,
    top: { kind: "tbd" },
    bottom: { kind: "tbd" },
  };
}

export function buildSingleEliminationBracket(
  tournamentId: number,
  users: TournamentPlayer[],
): SingleEliminationBracket | null {
  if (users.length === 0) {
    return null;
  }

  const shuffledUsers = seededShuffle(users, tournamentId);
  const selected = shuffledUsers.slice(0, Math.min(SINGLE_ELIMINATION_MAX_PARTICIPANTS, users.length));
  const bracketSize = nextPowerOfTwo(Math.max(1, selected.length));
  const byeCount = bracketSize - selected.length;
  const pool: (TournamentPlayer | null)[] = [...selected, ...Array<TournamentPlayer | null>(byeCount).fill(null)];
  const slots = seededShuffle(pool, tournamentId ^ 0x9e3779b9);

  const rounds: BracketRound[] = [];
  const numRounds = totalRoundsForBracketSize(bracketSize);

  for (let r = 0; r < numRounds; r++) {
    const matchesInRound = bracketSize >> (r + 1);

    if (r === 0) {
      const round1Matches: BracketMatch[] = [];
      for (let i = 0; i < matchesInRound; i++) {
        const a = slots[i * 2] ?? null;
        const b = slots[i * 2 + 1] ?? null;
        round1Matches.push({
          indexInRound: i,
          top: slotFromUser(a),
          bottom: slotFromUser(b),
        });
      }
      rounds.push({
        order: r,
        title: roundTitle(bracketSize, r),
        matches: round1Matches,
      });
    } else {
      rounds.push({
        order: r,
        title: roundTitle(bracketSize, r),
        matches: Array.from({ length: matchesInRound }, (_, i) => placeholderMatch(i)),
      });
    }
  }

  return {
    format: "single_elimination",
    maxParticipants: bracketSize,
    rounds,
  };
}
