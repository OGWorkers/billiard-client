import { create } from "zustand";
import { authService } from "@/services/authService";
import { User } from "@/types/user";

type AuthState = {
  user: User | null;
  loading: boolean;

  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  init: () => Promise<void>;
};

export const useAuth = create<AuthState>((set) => ({
  user: null,
  loading: false,

  login: async (email, password) => {
    set({ loading: true });

    const user = await authService.login({ email, password });

    set({ user, loading: false });
  },

  logout: () => {
    authService.logout();
    set({ user: null });
  },

  init: async () => {
    try {
      const user = await authService.me();
      set({ user });
    } catch {
      set({ user: null });
    }
  },
}));