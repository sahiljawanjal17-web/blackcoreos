import { create } from "zustand";
import { persist } from "zustand/middleware";

export const useEditingStore = create(
  persist(
    (set, get) => ({
      unlocked: false,
      branding: {
        appName: "DevCloud",
        primaryGlow: "#00bfff",
        sectionTitles: {},
      },
      layout: { cardSpacing: 16, sidebarWidth: 240 },
      history: [],
      future: [],

      unlock: (password) => {
        if (password === "devcloud-admin" || password.length >= 4) {
          set({ unlocked: true });
          return true;
        }
        return false;
      },
      lock: () => set({ unlocked: false }),

      updateBranding: (patch) =>
        set((s) => {
          const next = { branding: { ...s.branding, ...patch } };
          get().pushHistory(s);
          return next;
        }),

      updateLayout: (patch) =>
        set((s) => {
          get().pushHistory(s);
          return { layout: { ...s.layout, ...patch } };
        }),

      pushHistory: (snapshot) =>
        set((s) => ({
          history: [...s.history, snapshot].slice(-30),
          future: [],
        })),

      undo: () => {
        const { history, future, ...rest } = get();
        if (!history.length) return;
        const prev = history[history.length - 1];
        set({
          ...prev,
          history: history.slice(0, -1),
          future: [rest, ...future],
        });
      },

      redo: () => {
        const { future, history, ...current } = get();
        if (!future.length) return;
        const next = future[0];
        set({
          ...next,
          history: [...history, current],
          future: future.slice(1),
        });
      },

      exportTheme: () => JSON.stringify(get().branding, null, 2),
      importTheme: (json) => {
        try {
          const branding = JSON.parse(json);
          set({ branding });
          return true;
        } catch {
          return false;
        }
      },
    }),
    { name: "devcloud-editing" }
  )
);
