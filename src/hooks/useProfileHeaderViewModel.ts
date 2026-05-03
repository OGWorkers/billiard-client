"use client";

import { useMemo } from "react";
import type { User } from "@/types/user";
import {
  buildProfileHeaderViewModel,
  type ProfileHeaderViewModel,
} from "@/services/profileHeaderMapper";

export type { ProfileHeaderViewModel };

export function useProfileHeaderViewModel(
  player: User,
  fullName: string,
): ProfileHeaderViewModel {
  return useMemo(() => buildProfileHeaderViewModel(player, fullName), [player, fullName]);
}
