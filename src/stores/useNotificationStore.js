import { create } from "zustand";
import { useSettingsStore } from "./useSettingsStore";

export const useNotificationStore = create((set, get) => ({
  toasts: [],

  push: (toast) => {
    const prefs = useSettingsStore.getState().settings.notifications;
    const type = toast.type ?? "info";
    if (type === "security" && !prefs.securityAlerts) return;
    if (type === "backup" && !prefs.backupAlerts) return;
    if (type === "upload" && !prefs.upload) return;
    if (type === "login" && !prefs.login) return;
    if (type === "workspace" && !prefs.workspace) return;

    const id = crypto.randomUUID();
    set((s) => ({
      toasts: [...s.toasts, { id, ...toast, createdAt: Date.now() }].slice(-6),
    }));

    setTimeout(() => get().dismiss(id), toast.duration ?? 4000);
  },

  dismiss: (id) =>
    set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
}));
