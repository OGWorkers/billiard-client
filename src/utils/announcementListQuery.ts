import type { FilterState } from "@/hooks/useAnnouncementFilters";
import type { GetAnnouncementsParams } from "@/types/announcement";

function parseNum(v: string): number | undefined {
  if (!v.trim()) return undefined;
  const n = Number(v);
  return Number.isFinite(n) ? n : undefined;
}

/** Доп. query-параметры списка из расширенных фильтров (camelCase как у бэкенда). */
export function announcementFiltersToQueryExtras(filters: FilterState): Partial<GetAnnouncementsParams> {
  const out: Partial<GetAnnouncementsParams> = {};

  const cat = filters.category.trim();
  const sub = filters.subcategory.trim();
  const isEquipment = cat === "equipment";
  const isCoach = cat === "coach";
  const isMaster = cat === "master";
  const isService = isCoach || isMaster;

  if (isEquipment && sub === "balls" && filters.diameter.trim()) {
    out.ballDiameter = filters.diameter.trim();
  }
  if (isEquipment && sub === "balls" && filters.material.trim()) {
    out.ballMaterial = filters.material.trim();
  }
  if (isEquipment && sub === "tables" && filters.material.trim()) {
    out.tableMaterial = filters.material.trim();
  }
  if (isEquipment && sub === "cues" && filters.material.trim()) {
    out.cueMaterial = filters.material.trim();
  }
  if (isEquipment && sub === "balls" && filters.numbering.trim()) {
    const n = filters.numbering.trim().toLowerCase();
    if (n === "numbered" || n === "true" || n === "1" || n === "yes") out.ballNumbering = "true";
    else if (n === "plain" || n === "false" || n === "0" || n === "no") out.ballNumbering = "false";
    else out.ballNumbering = filters.numbering.trim();
  }
  if (isEquipment && sub === "tables" && filters.size.trim()) {
    out.tableSize = filters.size.trim();
  }
  if (isEquipment && sub === "tables" && filters.slabThickness.trim()) {
    out.tableSlabThickness = filters.slabThickness.trim();
  }
  if (isEquipment && sub === "tables" && filters.tableFurnitureType.trim()) {
    out.tableFurnitureType = filters.tableFurnitureType.trim();
  }
  if (isEquipment && sub === "cues" && filters.cueCut.trim()) {
    out.cueCut = filters.cueCut.trim();
  }
  if (isEquipment && sub === "cues" && filters.composition.trim()) {
    out.cueComposition = filters.composition.trim();
  }
  if (isEquipment && sub === "accessories" && filters.accessoryType.trim()) {
    out.accessoryType = filters.accessoryType.trim();
  }
  if (isEquipment && sub === "furniture" && filters.furnitureKind.trim()) {
    out.furnitureKind = filters.furnitureKind.trim();
  }

  if (isService && filters.experience.trim()) {
    out.experience = filters.experience.trim();
  }
  if (isService && filters.qualification.trim()) {
    out.qualification = filters.qualification.trim();
  }
  if (isCoach && filters.studentSkillLevel.trim()) {
    out.studentSkillLevel = filters.studentSkillLevel.trim();
  }

  const pMin = parseNum(filters.priceMin);
  const pMax = parseNum(filters.priceMax);
  if (pMin !== undefined) out.priceMin = pMin;
  if (pMax !== undefined) out.priceMax = pMax;

  return out;
}
