import { create } from "zustand";

type AuthState = {
  isAdmin: boolean;
  login: (password: string) => boolean;
  logout: () => void;
};

const ADMIN_PASSWORD = "demo123";

export const useAuthStore = create<AuthState>((set) => ({
  isAdmin: false,
  login: (password) => {
    const ok = password === ADMIN_PASSWORD;
    if (ok) {
      set({ isAdmin: true });
    }
    return ok;
  },
  logout: () => set({ isAdmin: false }),
}));