import { create } from "zustand";
import { persist } from "zustand/middleware";

export const useAppStore = create(
  persist(
    (set) => ({
      view: "front",
      activeNav: "programming",
      workspace: null,
      sidebarOpen: true,
      sidebarPinned: true,
      settingsSection: "general",
      settingsDirty: false,

      setView: (view) => set({ view }),
      setActiveNav: (activeNav) => set({ activeNav }),
      setWorkspace: (workspace) =>
        set({ workspace, view: workspace ? "workspace" : "front" }),
      clearWorkspace: () => set({ workspace: null, view: "front" }),

      setSidebarOpen: (sidebarOpen) => set({ sidebarOpen }),
      toggleSidebar: () => set((s) => ({ sidebarOpen: !s.sidebarOpen })),
      setSidebarPinned: (sidebarPinned) => set({ sidebarPinned }),

      setSettingsSection: (settingsSection) => set({ settingsSection }),
      setSettingsDirty: (settingsDirty) => set({ settingsDirty }),
    }),
    {
      name: "devcloud-app",
      partialize: (s) => ({
        sidebarPinned: s.sidebarPinned,
        settingsSection: s.settingsSection,
      }),
    }
  )
);
