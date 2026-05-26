import { create } from "zustand";
import { persist } from "zustand/middleware";
import {
  isLockedOut,
  recordFailedAuth,
  recordSuccessfulAuth,
} from "../engines/securityArchitecture";
import { verifyPassword } from "../engines/securityEngine";
import { useSettingsStore } from "./useSettingsStore";

const TIMEOUT_MS = {
  "1 minute": 60_000,
  "5 minutes": 300_000,
  "15 minutes": 900_000,
  "30 minutes": 1_800_000,
  "1 hour": 3_600_000,
  Never: Number.POSITIVE_INFINITY,
};

let idleTimer = null;

export const useSecuritySessionStore = create(
  persist(
    (set, get) => ({
      unlockedUntil: {},
      failedAttempts: 0,
      globallyLocked: false,
      lastActivityAt: Date.now(),
      unlockRevision: 0,

      isUnlocked: (section) => {
        if (isLockedOut()) return false;
        if (get().globallyLocked) return false;
        const until = get().unlockedUntil[section];
        return until != null && Date.now() < until;
      },

      touchActivity: () => {
        set({ lastActivityAt: Date.now() });
        get().resetIdleTimer();
      },

      resetIdleTimer: () => {
        const security = useSettingsStore.getState().settings.security;
        if (!security.autoLock) return;
        if (idleTimer) clearTimeout(idleTimer);
        const ms = TIMEOUT_MS[security.sessionTimeout] ?? TIMEOUT_MS["30 minutes"];
        if (!Number.isFinite(ms)) return;
        idleTimer = setTimeout(() => {
          get().lockAll();
        }, ms);
      },

      unlock: async (section, password) => {
        if (isLockedOut()) return false;

        const security = useSettingsStore.getState().settings.security;
        const hash = security.settingsPasswordHash || "";
        const ok =
          password === "biometric-auth" && security.biometric
            ? true
            : await verifyPassword(password, hash);

        if (!ok) {
          recordFailedAuth(section);
          set((s) => ({ failedAttempts: s.failedAttempts + 1 }));
          return false;
        }

        recordSuccessfulAuth(section);
        const timeout =
          security.autoLock === false
            ? Number.POSITIVE_INFINITY
            : TIMEOUT_MS[security.sessionTimeout] ?? TIMEOUT_MS["30 minutes"];

        set((s) => ({
          failedAttempts: 0,
          globallyLocked: false,
          lastActivityAt: Date.now(),
          unlockRevision: s.unlockRevision + 1,
          unlockedUntil: {
            ...s.unlockedUntil,
            [section]: Date.now() + timeout,
          },
        }));
        if (section === "settings" || section === "session") {
          sessionStorage.setItem("security_authenticated", "true");
        }
        get().resetIdleTimer();
        return true;
      },

      lock: (section) =>
        set((s) => {
          const next = { ...s.unlockedUntil };
          delete next[section];
          return { unlockedUntil: next };
        }),

      lockAll: () => {
        if (idleTimer) clearTimeout(idleTimer);
        sessionStorage.removeItem("security_authenticated");
        set((s) => ({
          unlockedUntil: {},
          globallyLocked: true,
          unlockRevision: s.unlockRevision + 1,
        }));
      },

      unlockGlobal: () => set({ globallyLocked: false }),

      /** After global AuthenticationFlow succeeds — unlock all protected surfaces. */
      grantFullAccess: () => {
        const security = useSettingsStore.getState().settings.security;
        const timeout =
          security.autoLock === false
            ? Number.POSITIVE_INFINITY
            : TIMEOUT_MS[security.sessionTimeout] ?? TIMEOUT_MS["30 minutes"];
        const until = Date.now() + timeout;
        sessionStorage.setItem("security_authenticated", "true");
        set((s) => ({
          globallyLocked: false,
          failedAttempts: 0,
          unlockRevision: s.unlockRevision + 1,
          unlockedUntil: {
            settings: until,
            session: until,
            security: until,
            danger: until,
            workspace: until,
            "editing-studio": until,
          },
        }));
        get().resetIdleTimer();
      },
    }),
    { name: "devcloud-security-session" }
  )
);
