import { create } from "zustand";
import { persist } from "zustand/middleware";

const defaultSessions = () => [
  {
    id: "current",
    device: "Windows • Chrome",
    ip: "192.168.1.*",
    lastActive: new Date().toISOString(),
    current: true,
  },
];

export const useAuthStore = create(
  persist(
    (set, get) => ({
      user: null,
      rememberMe: false,
      securityLogs: [],
      sessions: defaultSessions(),

      signUp: ({ email, username }) => {
        const user = {
          id: crypto.randomUUID(),
          email,
          username,
          plan: "Premium",
          status: "Active",
          avatar: null,
          verified: false,
          createdAt: new Date().toISOString(),
        };
        set({
          user,
          securityLogs: [
            ...get().securityLogs,
            { action: "Account created", at: new Date().toISOString() },
          ],
        });
        return { ok: true };
      },

      login: ({ email, rememberMe }) => {
        const stored = get().user;
        const user =
          stored?.email === email
            ? stored
            : {
                id: crypto.randomUUID(),
                email,
                username: email.split("@")[0],
                plan: "Premium",
                status: "Active",
                avatar: null,
                verified: true,
                createdAt: new Date().toISOString(),
              };
        set({
          user: { ...user, verified: true },
          rememberMe,
          securityLogs: [
            ...get().securityLogs,
            { action: "Login successful", at: new Date().toISOString() },
          ],
        });
        return { ok: true };
      },

      logout: () => {
        set({
          user: get().rememberMe ? null : null,
          securityLogs: [
            ...get().securityLogs,
            { action: "Logged out", at: new Date().toISOString() },
          ],
        });
        if (!get().rememberMe) set({ user: null });
        else set({ user: null });
      },

      updateProfile: (patch) =>
        set((s) => ({
          user: s.user ? { ...s.user, ...patch } : null,
          securityLogs: [
            ...s.securityLogs,
            { action: "Profile updated", at: new Date().toISOString() },
          ],
        })),

      changePassword: () =>
        set((s) => ({
          securityLogs: [
            ...s.securityLogs,
            { action: "Password changed", at: new Date().toISOString() },
          ],
        })),

      addSecurityLog: (action) =>
        set((s) => ({
          securityLogs: [
            { action, at: new Date().toISOString() },
            ...s.securityLogs,
          ].slice(0, 50),
        })),
    }),
    { name: "devcloud-auth" }
  )
);
