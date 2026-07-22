import { create } from "zustand";

interface User {
  id: string;
  name: string;
  role: string;
  token: string;
}

interface BankState {
  user: User | null;
  isAuthenticated: boolean;
  activeDemoStep: number; // Section 13: Banking Demo loop step tracker
  login: (user: User) => void;
  logout: () => void;
  setDemoStep: (step: number) => void;
  nextDemoStep: () => void;
}

export const useBankStore = create<BankState>((set) => ({
  user: typeof window !== "undefined" ? JSON.parse(localStorage.getItem("aegis_bank") || "null") : null,
  isAuthenticated: typeof window !== "undefined" ? !!localStorage.getItem("aegis_bank") : false,
  activeDemoStep: 0,
  login: (user) => {
    localStorage.setItem("aegis_bank", JSON.stringify(user));
    set({ user, isAuthenticated: true });
  },
  logout: () => {
    localStorage.removeItem("aegis_bank");
    set({ user: null, isAuthenticated: false, activeDemoStep: 0 });
  },
  setDemoStep: (step) => set({ activeDemoStep: step }),
  nextDemoStep: () => set((state) => ({ activeDemoStep: Math.min(state.activeDemoStep + 1, 6) })),
}));
