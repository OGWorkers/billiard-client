import type { User } from "@/types/user";

export type MyProfilePageView =
  | { kind: "loading" }
  | { kind: "session_required" }
  | { kind: "ready"; user: User };

export function getMyProfilePageView(
  initialized: boolean,
  isAuthorized: boolean,
  user: User | null,
): MyProfilePageView {
  if (!initialized) return { kind: "loading" };
  if (!isAuthorized || !user) return { kind: "session_required" };
  return { kind: "ready", user };
}
