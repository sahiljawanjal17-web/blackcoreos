import { create } from "zustand";
import { persist } from "zustand/middleware";
import {
  createRestorePoint,
  downloadFullBackup,
  downloadSettingsBackup,
  downloadWorkspacesBackup,
  listRestorePoints,
  mergeImportedSettings,
  restoreFromPoint,
  validateImportPayload,
} from "../engines/backupEngine";
import { hashPassword } from "../engines/securityEngine";
import { applyAllSettings } from "../engines/settingsEffectEngine";
import { calculateWorkspaceStorageGb } from "../engines/storageEngine";
import { debounce } from "../utils/debounce";

export const defaultSettings = {
  general: {
    language: "English",
    timezone: "UTC+00:00",
    dateFormat: "MM/DD/YYYY",
    animations: true,
    compactMode: false,
    startupAnimation: true,
    performanceMode: false,
    motionReduction: false,
    keyboardShortcuts: true,
    accessibility: true,
    uiDensity: "comfortable",
    smoothScrolling: true,
    hoverIntensity: 100,
    cursorGlowIntensity: 80,
  },
  appearance: {
    primaryNeon: "#00bfff",
    secondaryNeon: "#7de3ff",
    accentGlow: "#aa3bff",
    blurIntensity: 12,
    borderGlow: 0.35,
    glassTransparency: 0.82,
    cardBackground: "#0a0f1e",
    shadowIntensity: 100,
    animationSpeed: 1,
    transitionSpeed: 1,
    hoverIntensity: 100,
    fontFamily: "Segoe UI, system-ui, sans-serif",
    fontSize: 16,
    iconSize: 1,
    borderRadius: 16,
    sidebarColor: "#050816",
    workspaceBackground: "#050816",
    dashboardBackground: "#050816",
  },
  security: {
    passwordStrength: "Strong",
    twoFactor: true,
    biometric: true,
    fingerprintCount: 2,
    faceUnlock: false,
    sessionTimeout: "30 minutes",
    loginAlerts: true,
    suspiciousActivity: true,
    encryption: "AES-256 Enabled",
    settingsProtected: true,
    settingsPasswordHash: "",
    editingStudioProtected: true,
    autoLock: "5 minutes",
    recoveryEmail: "",
    backupCodesEnabled: true,
  },
  privacy: {
    profileVisibility: "Private",
    hiddenStatus: false,
    hiddenMode: false,
    analytics: false,
    tracking: false,
    dataEncryption: true,
    privateMode: false,
    privateWorkspaceMode: false,
    activityVisibility: "Only me",
    cloudSync: true,
    deviceAuthorization: true,
  },
  notifications: {
    email: true,
    push: true,
    securityAlerts: true,
    backupAlerts: true,
    upload: true,
    login: true,
    workspace: true,
    weeklyReports: false,
  },
  workspace: {
    defaultView: "list",
    fileDensity: "normal",
    autoSave: true,
    hiddenFiles: false,
    previewPane: true,
    defaultSort: "name",
    compactWorkspace: false,
    tableSpacing: "normal",
    iconScale: 1,
    workspaceAnimations: true,
  },
  storage: {
    storageUsedGb: 0,
    storageLimitGb: 100,
    uploadLimitMb: 500,
    autoCleanup: false,
    versionHistory: true,
    compression: true,
    cacheEnabled: true,
    trashAutoDeleteDays: 30,
  },
  backup: {
    autoBackup: true,
    frequency: "Daily",
    cloudBackup: true,
    lastBackup: null,
    restorePoints: 0,
  },
};

function sectionChanged(a, b) {
  return JSON.stringify(a) !== JSON.stringify(b);
}

const applyDebounced = debounce((settings) => {
  applyAllSettings(settings);
}, 80);

function syncEffects(settings, immediate = false) {
  if (immediate) applyAllSettings(settings);
  else applyDebounced(settings);
}

export const useSettingsStore = create(
  persist(
    (set, get) => ({
      settings: structuredClone(defaultSettings),
      draft: null,
      appearanceHistory: [],
      appearanceFuture: [],

      hydrate: () => {
        const { settings } = get();
        applyAllSettings(settings);
      },

      loadDraft: () => {
        const settings = get().settings;
        set({ draft: structuredClone(settings) });
      },

      cancelDraft: () => {
        const { settings } = get();
        applyAllSettings(settings);
        set({ draft: null });
      },

      cancelSectionDraft: (section) =>
        set((s) => {
          if (!s.draft) return s;
          const next = {
            ...s.draft,
            [section]: structuredClone(s.settings[section]),
          };
          syncEffects(next, true);
          return { draft: next };
        }),

      updateDraft: (section, key, value) =>
        set((s) => {
          if (!s.draft) return s;
          const next = {
            ...s.draft,
            [section]: { ...s.draft[section], [key]: value },
          };
          syncEffects(next, true); // Always apply immediately for better responsiveness
          return { draft: next };
        }),

      saveDraft: () => {
        const { draft } = get();
        if (!draft) return;
        set({ settings: draft, draft: null });
        applyAllSettings(draft);
      },

      isSectionDirty: (section) => {
        const { settings, draft } = get();
        if (!draft) return false;
        return sectionChanged(settings[section], draft[section]);
      },

      isDirty: () => {
        const { settings, draft } = get();
        if (!draft) return false;
        return sectionChanged(settings, draft);
      },

      resetSection: (section) =>
        set((s) => {
          const patch = structuredClone(defaultSettings[section]);
          const settings = { ...s.settings, [section]: patch };
          const draft = s.draft
            ? { ...s.draft, [section]: structuredClone(patch) }
            : null;
          syncEffects(draft ?? settings, true);
          return { settings, draft };
        }),

      resetAll: () => {
        const settings = structuredClone(defaultSettings);
        set({
          settings,
          draft: null,
          appearanceHistory: [],
          appearanceFuture: [],
        });
        applyAllSettings(settings);
      },

      restoreDefaults: () => get().resetAll(),

      setSecurityPassword: async (password) => {
        const hash = password ? await hashPassword(password) : "";
        set((s) => {
          const security = {
            ...s.settings.security,
            settingsPasswordHash: hash,
            settingsProtected: !!hash,
          };
          const settings = { ...s.settings, security };
          const draft = s.draft ? { ...s.draft, security } : null;
          return { settings, draft };
        });
      },

      recalcStorage: (workspaces) =>
        set((s) => {
          const used = calculateWorkspaceStorageGb(workspaces);
          const storage = { ...s.settings.storage, storageUsedGb: used };
          const settings = { ...s.settings, storage };
          const draft = s.draft ? { ...s.draft, storage } : null;
          return { settings, draft };
        }),

      pushAppearanceUndo: () =>
        set((s) => {
          if (!s.draft) return s;
          return {
            appearanceHistory: [s.draft.appearance, ...s.appearanceHistory].slice(
              0,
              30
            ),
            appearanceFuture: [],
          };
        }),

      undoAppearance: () => {
        const { draft, appearanceHistory, appearanceFuture } = get();
        if (!draft || !appearanceHistory.length) return;
        const [prev, ...rest] = appearanceHistory;
        const next = { ...draft, appearance: prev };
        set({
          draft: next,
          appearanceHistory: rest,
          appearanceFuture: [draft.appearance, ...appearanceFuture],
        });
        applyAllSettings(next);
      },

      redoAppearance: () => {
        const { draft, appearanceHistory, appearanceFuture } = get();
        if (!draft || !appearanceFuture.length) return;
        const [nextApp, ...rest] = appearanceFuture;
        const next = { ...draft, appearance: nextApp };
        set({
          draft: next,
          appearanceHistory: [draft.appearance, ...appearanceHistory],
          appearanceFuture: rest,
        });
        applyAllSettings(next);
      },

      initAppearance: () => applyAllSettings(get().settings),

      exportSettingsJson: () => JSON.stringify(get().settings, null, 2),

      exportSettingsFile: () => downloadSettingsBackup(get().settings),

      exportWorkspacesFile: (workspaces) =>
        downloadWorkspacesBackup(workspaces),

      exportFullFile: (workspaces) =>
        downloadFullBackup(get().settings, workspaces),

      importSettingsJson: (json) => {
        try {
          const parsed = JSON.parse(json);
          const check = validateImportPayload(parsed);
          if (!check.ok) return { ok: false, error: check.error };
          const merged = mergeImportedSettings(check.data);
          set({ settings: merged, draft: structuredClone(merged) });
          applyAllSettings(merged);
          return { ok: true };
        } catch {
          return { ok: false, error: "Invalid JSON" };
        }
      },

      createBackupSnapshot: (workspaces) => {
        const payload = {
          settings: get().settings,
          workspaces,
        };
        const point = createRestorePoint("Manual snapshot", payload);
        set((s) => ({
          settings: {
            ...s.settings,
            backup: {
              ...s.settings.backup,
              lastBackup: new Date().toLocaleString(),
              restorePoints: listRestorePoints().length,
            },
          },
        }));
        return point;
      },

      restoreSnapshot: (id) => restoreFromPoint(id),

      listRestorePoints: () => listRestorePoints(),
    }),
    {
      name: "devcloud-settings",
      onRehydrateStorage: () => (state) => {
        if (state) applyAllSettings(state.settings);
      },
    }
  )
);
