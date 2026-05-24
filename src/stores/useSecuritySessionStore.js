import { create } from "zustand";
import { persist } from "zustand/middleware";
import { verifyPassword } from "../engines/securityEngine";
import { useSettingsStore } from "./useSettingsStore";

const TIMEOUT_MS = {
  "1 minute": 60_000,
  "5 minutes": 300_000,
  "15 minutes": 900_000,
  "30 minutes": 1_800_000,
};

export const useSecuritySessionStore = create(
  persist(
    (set, get) => ({
      unlockedUntil: {},
      failedAttempts: 0,

      isUnlocked: (section) => {
        const until = get().unlockedUntil[section];
        return until != null && Date.now() < until;
      },

      unlock: async (section, password) => {
        const security = useSettingsStore.getState().settings.security;
        const hash = security.settingsPasswordHash || "";
        const ok =
          password === "biometric-auth" && security.biometric
            ? true
            : await verifyPassword(password, hash);
        if (!ok) {
          set((s) => ({ failedAttempts: s.failedAttempts + 1 }));
          return false;
        }
        const timeout =
          TIMEOUT_MS[security.autoLock] ?? TIMEOUT_MS["5 minutes"];
        set((s) => ({
          failedAttempts: 0,
          unlockedUntil: {
            ...s.unlockedUntil,
            [section]: Date.now() + timeout,
          },
        }));
        return true;
      },

      lock: (section) =>
        set((s) => {
          const next = { ...s.unlockedUntil };
          delete next[section];
          return { unlockedUntil: next };
        }),

      lockAll: () => set({ unlockedUntil: {} }),
    }),
    { name: "devcloud-security-session" }
  )
);
