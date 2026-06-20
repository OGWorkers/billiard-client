import { create } from "zustand";
import type { LegalStatusFormState } from "@/types/profileLegalApplicationForm";

export type SubscriptionDraft = {
  form: LegalStatusFormState;
  countryCode: string;
  selectedClubId: string;
};

type SubscriptionDraftState = {
  draft: SubscriptionDraft | null;
  setDraft: (draft: SubscriptionDraft) => void;
  clearDraft: () => void;
};

export const useSubscriptionDraft = create<SubscriptionDraftState>((set) => ({
  draft: null,
  setDraft: (draft) => set({ draft }),
  clearDraft: () => set({ draft: null }),
}));
