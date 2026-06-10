import { create } from "zustand";
import { authService } from "@/services/authService";
import { tokenService } from "@/lib/tokenService";
import { User } from "@/types/user";

type AuthState = {
  user: User | null;
  loading: boolean;
  initialized: boolean;

  login: (phone: string, password: string) => Promise<void>;
  logout: () => void;
  init: () => Promise<void>;
};

export const useAuth = create<AuthState>((set) => ({
  user: null,
  loading: false,
  initialized: false,

  login: async (phone, password) => {
    set({ loading: true });
    try {
      const loginUser = await authService.login({ phone, password });
      try {
        const fullUser = await authService.me();
        set({ user: fullUser, loading: false });
      } catch {
        set({ user: loginUser, loading: false });
      }
    } catch (error) {
      set({ loading: false });
      throw error;
    }
  },

  logout: () => {
    void authService.logout();
    set({ user: null });
  },

  init: async () => {
    if (typeof window !== "undefined" && window.location.pathname.startsWith("/admin")) {
      set({ loading: false, initialized: true });
      return;
    }

    const token = tokenService.get();

    set({ loading: true });

    try {
      if (!token || tokenService.isExpired(token)) {
        await authService.refreshAccessToken();
      }

      const user = await authService.me();
      set({ user, loading: false, initialized: true });
    } catch (error: unknown) {
      if ((error as { response?: { status?: number } })?.response?.status === 401) {
        tokenService.clear();
        set({ user: null });
      }
      set({ loading: false, initialized: true });
    }
  },
}));