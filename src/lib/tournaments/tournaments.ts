import { promises as fs } from "node:fs";
import path from "node:path";
import { randomUUID } from "node:crypto";

import { seedTournaments } from "@/data/tournaments/seed-tournaments";
import {
  isTournamentBracketType,
  type Tournament,
  type TournamentBracketType,
  type TournamentPayload,
} from "@/types/tournaments";

const TOURNAMENTS_STORAGE_PATH = path.join(
  process.cwd(),
  "storage",
  "tournaments.json",
);

const formatDate = (dateIso: string): number => new Date(dateIso).getTime();

const normalizeBracketType = (value: unknown): TournamentBracketType =>
  isTournamentBracketType(value) ? value : "single_elimination";

const normalizeTournament = (raw: Partial<Tournament> & { id: string }): Tournament => ({
  id: raw.id,
  title: raw.title ?? "",
  format: raw.format ?? "",
  category: raw.category ?? "",
  billiardType: raw.billiardType ?? "",
  discipline: raw.discipline ?? "",
  bracketType: normalizeBracketType(raw.bracketType),
  organizer: raw.organizer ?? "",
  address: raw.address ?? "",
  city: raw.city ?? "",
  club: raw.club ?? "",
  startDate: raw.startDate ?? "",
  endDate: raw.endDate ?? "",
  playersCount: Number(raw.playersCount ?? 0),
  prizeKzt: Number(raw.prizeKzt ?? 0),
});

export const readStoredTournaments = async (): Promise<Tournament[]> => {
  try {
    const fileContent = await fs.readFile(TOURNAMENTS_STORAGE_PATH, "utf8");
    const parsed = JSON.parse(fileContent) as unknown;
    if (!Array.isArray(parsed)) {
      return [];
    }

    return parsed
      .filter(
        (item): item is Partial<Tournament> & { id: string } =>
          typeof item === "object" &&
          item !== null &&
          "id" in item &&
          typeof (item as { id?: unknown }).id === "string",
      )
      .map((item) =>
        normalizeTournament({
          ...item,
          club: item.club ?? (item as { venue?: string }).venue ?? "",
        }),
      );
  } catch {
    return [];
  }
};

export const readAllTournaments = async (): Promise<Tournament[]> => {
  const storedTournaments = await readStoredTournaments();
  const merged = [...seedTournaments, ...storedTournaments];
  return merged.sort(
    (left, right) => formatDate(left.startDate) - formatDate(right.startDate),
  );
};

export const createTournament = async (
  payload: TournamentPayload,
): Promise<Tournament> => {
  const existing = await readStoredTournaments();
  const created: Tournament = {
    ...payload,
    id: `created-${randomUUID()}`,
  };

  const nextTournaments = [...existing, created];
  await fs.writeFile(
    TOURNAMENTS_STORAGE_PATH,
    JSON.stringify(nextTournaments, null, 2),
    "utf8",
  );

  return created;
};
