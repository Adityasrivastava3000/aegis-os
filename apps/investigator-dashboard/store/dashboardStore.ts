import { create } from "zustand";

interface User {
  id: string;
  name: string;
  role: string;
  token: string;
}

interface DashboardState {
  user: User | null;
  isAuthenticated: boolean;
  selectedCaseId: string | null;
  login: (user: User) => void;
  logout: () => void;
  setSelectedCaseId: (id: string | null) => void;
}

export const useDashboardStore = create<DashboardState>((set) => ({
  user: typeof window !== "undefined" ? JSON.parse(localStorage.getItem("aegis_investigator") || "null") : null,
  isAuthenticated: typeof window !== "undefined" ? !!localStorage.getItem("aegis_investigator") : false,
  selectedCaseId: null,
  login: (user) => {
    localStorage.setItem("aegis_investigator", JSON.stringify(user));
    set({ user, isAuthenticated: true });
  },
  logout: () => {
    localStorage.removeItem("aegis_investigator");
    set({ user: null, isAuthenticated: false, selectedCaseId: null });
  },
  setSelectedCaseId: (id) => set({ selectedCaseId: id }),
}));
