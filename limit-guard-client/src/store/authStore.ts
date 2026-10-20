import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { UserDataInterface } from "../interfaces/user.interface";

interface AuthState {
  user: UserDataInterface | null;
  isLoading: boolean;

  setUser: (user: Partial<UserDataInterface> | null) => void;
  setLoading: (value: boolean) => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      isLoading: false,

    setUser: (userData) =>
      set((state) => {
        if (userData === null) {
          return {
            user: null,
          };
        }

        return {
          user: {
            ...state.user,
            ...userData,
          } as UserDataInterface,
        };
      }),

      setLoading: (value) =>
        set({
          isLoading: value,
        }),
    }),
    {
      name: "auth-storage",
      // isLoading must NOT persist — otherwise a fresh visit to /login
      // gets stuck on the loading screen forever.
      partialize: (state) => ({ user: state.user }),
    }
  )
);
