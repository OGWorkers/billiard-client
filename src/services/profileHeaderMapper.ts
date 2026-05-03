import type { User } from "@/types/user";

export type ProfileHeaderViewModel = {
  displayName: string;
  worldRank: string;
  genderLabel: string;
  countryLabel: string;
  cityLabel: string;
  phoneStr: string;
  emailStr: string;
  showPhoneBlock: boolean;
  showEmailBlock: boolean;
  userTypeLabel: string;
};

export function formatGenderLabel(gender?: string): string {
  if (!gender) return "—";
  if (gender === "male") return "Мужской";
  if (gender === "female") return "Женский";
  return "—";
}

export function formatUserTypeLabel(type?: string): string {
  if (!type) return "—";
  if (type === "juridical") return "Юридическое лицо";
  if (type === "physical") return "Физическое лицо";
  return "—";
}

export function buildProfileHeaderViewModel(player: User, fullName: string): ProfileHeaderViewModel {
  const displayName = fullName.trim() || "—";

  const cueFedRatingEntry =
    player.ratings?.find((rating) => rating.category?.toLowerCase().includes("cuefed")) ??
    player.ratings?.[0];
  const worldRank =
    cueFedRatingEntry?.rank != null && cueFedRatingEntry.rank > 0
      ? `#${cueFedRatingEntry.rank}`
      : "—";

  const phoneStr = typeof player.phone === "string" ? player.phone.trim() : "";
  const emailStr = typeof player.email === "string" ? player.email.trim() : "";

  return {
    displayName,
    worldRank,
    genderLabel: formatGenderLabel(player.gender),
    countryLabel: player.country || "—",
    cityLabel: player.city || "—",
    phoneStr,
    emailStr,
    showPhoneBlock: phoneStr.length > 0,
    showEmailBlock: emailStr.length > 0,
    userTypeLabel: formatUserTypeLabel(player.type),
  };
}
