import { create } from "zustand";

interface User {
  id: string;
  name: string;
  role: string;
  token: string;
}

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  login: (user: User) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: typeof window !== "undefined" ? JSON.parse(localStorage.getItem("aegis_user") || "null") : null,
  isAuthenticated: typeof window !== "undefined" ? !!localStorage.getItem("aegis_user") : false,
  login: (user) => {
    localStorage.setItem("aegis_user", JSON.stringify(user));
    set({ user, isAuthenticated: true });
  },
  logout: () => {
    localStorage.removeItem("aegis_user");
    set({ user: null, isAuthenticated: false });
  },
}));
