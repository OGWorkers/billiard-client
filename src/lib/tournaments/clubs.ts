import { promises as fs } from "node:fs";
import path from "node:path";

import type { Club } from "@/types/clubs";

const CLUBS_STORAGE_PATH = path.join(process.cwd(), "storage", "clubs.json");

const isClubShape = (item: unknown): item is Partial<Club> =>
  typeof item === "object" &&
  item !== null &&
  typeof (item as { id?: unknown }).id === "string" &&
  typeof (item as { name?: unknown }).name === "string";

const normalizeClub = (raw: Partial<Club>): Club => ({
  id: raw.id ?? "",
  name: raw.name ?? "",
  ...(typeof raw.city === "string" && raw.city.trim() !== ""
    ? { city: raw.city.trim() }
    : {}),
});

export const readMyClubs = async (): Promise<Club[]> => {
  try {
    const fileContent = await fs.readFile(CLUBS_STORAGE_PATH, "utf8");
    const parsed = JSON.parse(fileContent) as unknown;
    if (!Array.isArray(parsed)) {
      return [];
    }

    return parsed
      .filter(isClubShape)
      .map((item) => normalizeClub(item))
      .filter((club) => club.id !== "" && club.name !== "");
  } catch {
    return [];
  }
};
