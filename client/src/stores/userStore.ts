import { create } from "zustand";
import type { User } from "../types";
import { fetchMe, login as loginApi, register as registerApi } from "../services/auth";

interface UserState {
  user: User | null;
  loading: boolean;
  checkAuth: () => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, nickname: string) => Promise<void>;
  logout: () => void;
  setStage: (stageId: string) => void;
}

export const useUserStore = create<UserState>((set) => ({
  user: null,
  loading: true,

  checkAuth: async () => {
    try {
      const { user } = await fetchMe();
      set({ user, loading: false });
    } catch {
      set({ user: null, loading: false });
    }
  },

  login: async (email, password) => {
    const { user } = await loginApi(email, password);
    set({ user });
  },

  register: async (email, password, nickname) => {
    const { user } = await registerApi(email, password, nickname);
    set({ user });
  },

  logout: () => set({ user: null }),

  setStage: (stageId) => {
    set((s) => (s.user ? { user: { ...s.user, stageId } } : {}));
  },
}));
