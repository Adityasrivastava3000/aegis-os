import { create } from "zustand";

interface User {
  id: string;
  name: string;
  role: string;
  token: string;
}

interface AdminState {
  user: User | null;
  isAuthenticated: boolean;
  activeFailureMode: boolean; // For Section 14 failure mode simulation
  login: (user: User) => void;
  logout: () => void;
  toggleFailureMode: (status: boolean) => void;
}

export const useAdminStore = create<AdminState>((set) => ({
  user: typeof window !== "undefined" ? JSON.parse(localStorage.getItem("aegis_admin") || "null") : null,
  isAuthenticated: typeof window !== "undefined" ? !!localStorage.getItem("aegis_admin") : false,
  activeFailureMode: false,
  login: (user) => {
    localStorage.setItem("aegis_admin", JSON.stringify(user));
    set({ user, isAuthenticated: true });
  },
  logout: () => {
    localStorage.removeItem("aegis_admin");
    set({ user: null, isAuthenticated: false });
  },
  toggleFailureMode: (status) => set({ activeFailureMode: status }),
}));
