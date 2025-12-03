import { create } from "zustand";
import { persist } from "zustand/middleware";

type SessionState = {
  token: string | null;
  setToken: (t: string) => void;
  clear: () => void;
};

export const useSessionStore = create<SessionState>()(
  persist(
    (set) => ({
      token: null,
      setToken: (t) => set({ token: t }),
      clear: () => set({ token: null }),
    }),
    { name: "admin_session" } // localStorage key
  )
);
