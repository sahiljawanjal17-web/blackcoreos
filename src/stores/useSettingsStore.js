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
import { applyAllSettings } from "../engines/settingsEffectEngine";
import { resolveSettingsDraft } from "../engines/settingsDependencyEngine";
import { resolveSecurityPrivacyDraft } from "../engines/settingsSecurityDependency";
import { syncSecurityArchitecture } from "../engines/securityArchitecture";
import { clearAppCache, calculateWorkspaceStorageGb } from "../engines/storageEngine";
import { debounce } from "../utils/debounce";
import { useAuthStore } from "./useAuthStore";
import { useSecuritySessionStore } from "./useSecuritySessionStore";
import { useSecurityStore } from "./useSecurityStore";
import { useWorkspaceStore } from "./useWorkspaceStore";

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
    commandPalette: true,
    cinematicMotion: false,
    accessibilityLargeText: false,
    accessibilityHighContrast: false,
    accessibilityReducedFlash: false,
  },
  appearance: {
    visualPreset: "developer-dark",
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
    biometric: false,
    fingerprintCount: 0,
    fingerprintEnabled: false,
    faceUnlock: false,
    passwordEnabled: false,
    sessionTimeout: "30 minutes",
    loginAlerts: true,
    suspiciousActivity: true,
    encryption: "AES-256 Enabled",
    encryptionEnabled: true,
    settingsProtected: false,
    settingsPasswordHash: "",
    editingStudioProtected: true,
    autoLock: true,
    recoveryEmail: "",
    backupCodesEnabled: true,
    recoveryCodes: [],
    requireAuthentication: false,
    allowSkip: false,
    authChain: ["fingerprint", "password", "recovery"],
  },
  privacy: {
    profileVisibility: "Private",
    activityVisibility: "Only me",
    hiddenOwnerMode: false,
    stealthMode: false,
    hiddenEditingControls: false,
    hiddenAdminTools: false,
    hiddenTripleDotMenus: false,
    privateWorkspaceMode: false,
    secureViewingMode: false,
    hiddenStorageProtection: false,
    encryptedMode: true,
    analytics: false,
    tracking: false,
    cloudSync: true,
    deviceAuthorization: true,
    hiddenStatus: false,
    hiddenMode: false,
    privateMode: false,
    dataEncryption: true,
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
    memory: {
      lastWorkspaceKey: "",
      lastView: "list",
      lastSort: "name",
      previewOpen: true,
      selectedFileId: null,
    },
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

function migrateSettings(raw) {
  const base = structuredClone(defaultSettings);
  if (!raw) return base;
  return {
    ...base,
    ...raw,
    general: { ...base.general, ...raw.general },
    appearance: { ...base.appearance, ...raw.appearance },
    workspace: {
      ...base.workspace,
      ...raw.workspace,
      memory: { ...base.workspace.memory, ...raw.workspace?.memory },
    },
    security: { ...base.security, ...raw.security },
    privacy: { ...base.privacy, ...raw.privacy },
  };
}

function syncEffects(settings, immediate = false) {
  if (immediate) applyAllSettings(settings);
  else applyDebounced(settings);
}

function syncSecurityStoreFromSettings(settings) {
  syncSecurityArchitecture(settings);
}

function createDefaultAuthState() {
  return {
    user: null,
    rememberMe: false,
    securityLogs: [],
    sessions: [
      {
        id: "current",
        device: "Windows • Chrome",
        ip: "192.168.1.*",
        lastActive: new Date().toISOString(),
        current: true,
      },
    ],
  };
}

export const useSettingsStore = create(
  persist(
    (set, get) => ({
      settings: structuredClone(defaultSettings),
      draft: null,
      appearanceHistory: [],
      appearanceFuture: [],

      hydrate: () => {
        const migrated = migrateSettings(get().settings);
        set({ settings: migrated });
        syncSecurityStoreFromSettings(migrated);
        applyAllSettings(migrated);
      },

      updateWorkspaceMemory: (patch) => {
        set((s) => {
          const base = s.draft ?? s.settings;
          const workspace = {
            ...base.workspace,
            memory: { ...base.workspace.memory, ...patch },
          };
          const nextBase = { ...base, workspace };
          syncEffects(nextBase, true);
          if (s.draft) return { draft: nextBase };
          return { settings: nextBase };
        });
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
          let next = resolveSettingsDraft(s.draft, section, key, value);
          if (section === "security" || section === "privacy") {
            next = resolveSecurityPrivacyDraft(next, section, key, value);
            syncSecurityArchitecture(next);
          }
          syncEffects(next, true);
          return { draft: next };
        }),

      saveDraft: () => {
        const { draft } = get();
        if (!draft) return;
        set({ settings: draft, draft: null });
        syncSecurityStoreFromSettings(draft);
        applyAllSettings(draft);
      },

      /** Persist security/privacy/account draft immediately (no separate Save click). */
      persistCriticalDraft: () => {
        const { draft, settings } = get();
        const next = draft ?? settings;
        if (!next) return;
        const cloned = structuredClone(next);
        set({ settings: cloned, draft: get().draft ? cloned : null });
        syncSecurityStoreFromSettings(cloned);
        applyAllSettings(cloned);
      },

      /** Atomic security update — stable toggles, instant persist, draft stays in sync. */
      updateSecuritySetting: (key, value) => {
        set((s) => {
          const base = s.draft ?? s.settings;
          let next = resolveSecurityPrivacyDraft(structuredClone(base), "security", key, value);
          syncSecurityArchitecture(next);
          syncEffects(next, true);
          const cloned = structuredClone(next);
          return {
            settings: cloned,
            draft: s.draft ? cloned : null,
          };
        });
      },

      patchSecuritySettings: (patch) => {
        set((s) => {
          let next = structuredClone(s.draft ?? s.settings);
          for (const [key, value] of Object.entries(patch)) {
            next = resolveSecurityPrivacyDraft(next, "security", key, value);
          }
          syncSecurityArchitecture(next);
          syncEffects(next, true);
          const cloned = structuredClone(next);
          return {
            settings: cloned,
            draft: s.draft ? cloned : null,
          };
        });
      },

      updateDraftAndPersist: (section, key, value) => {
        set((s) => {
          const base = s.draft ?? s.settings;
          let next = resolveSettingsDraft(base, section, key, value);
          if (section === "security" || section === "privacy" || section === "account") {
            next = resolveSecurityPrivacyDraft(next, section, key, value);
            syncSecurityArchitecture(next);
          }
          syncEffects(next, true);
          const cloned = structuredClone(next);
          return { settings: cloned, draft: s.draft ? cloned : null };
        });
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
        syncSecurityStoreFromSettings(settings);
        applyAllSettings(settings);
      },

      restoreDefaults: () => get().resetAll(),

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
          syncSecurityStoreFromSettings(merged);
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
        const restorePoints = listRestorePoints().length;
        set((s) => ({
          settings: {
            ...s.settings,
            backup: {
              ...s.settings.backup,
              lastBackup: new Date().toLocaleString(),
              restorePoints,
            },
          },
        }));
        return point;
      },

      restoreSnapshot: (id) => {
        const payload = restoreFromPoint(id);
        if (!payload?.settings) return payload;
        const next = structuredClone(payload.settings);
        set({ settings: next, draft: structuredClone(next) });
        syncSecurityStoreFromSettings(next);
        applyAllSettings(next);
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
        return payload;
      },

      clearAllBackups: () => {
        localStorage.removeItem("devcloud-restore-points");
        set((s) => ({
          settings: {
            ...s.settings,
            backup: {
              ...s.settings.backup,
              lastBackup: null,
              restorePoints: 0,
            },
          },
        }));
        return true;
      },

      wipeAllData: () => {
        const fresh = structuredClone(defaultSettings);
        localStorage.removeItem("devcloud-settings");
        localStorage.removeItem("devcloud-security");
        localStorage.removeItem("devcloud-security-session");
        localStorage.removeItem("devcloud-workspaces");
        localStorage.removeItem("devcloud-auth");
        localStorage.removeItem("devcloud-restore-points");
        clearAppCache();
        sessionStorage.removeItem("security_authenticated");

        useSettingsStore.persist?.clearStorage?.();
        useSecurityStore.persist?.clearStorage?.();
        useSecuritySessionStore.persist?.clearStorage?.();
        useWorkspaceStore.persist?.clearStorage?.();
        useAuthStore.persist?.clearStorage?.();

        useWorkspaceStore.setState({ workspaces: {} });
        useAuthStore.setState(createDefaultAuthState());
        useSecuritySessionStore.setState({ unlockedUntil: {}, failedAttempts: 0 });
        useSecurityStore.setState({
          passwordEnabled: false,
          fingerprintEnabled: false,
          faceLockEnabled: false,
          passwordHash: "",
          passwordType: "string",
          fingerprintData: null,
          faceData: null,
          recoveryCodes: [],
          recoveryEmail: "",
          sessionTimeout: "30 minutes",
          autoLock: true,
          trustedDevices: [],
          allowSkip: true,
          requireAuthentication: false,
          currentAuthStep: 0,
          authMethods: [],
          failedAttempts: 0,
          recentActivity: [],
        });

        set({ settings: fresh, draft: null, appearanceHistory: [], appearanceFuture: [] });
        syncSecurityStoreFromSettings(fresh);
        applyAllSettings(fresh);
        return { ok: true };
      },

      deleteAccount: () => {
        useAuthStore.setState(createDefaultAuthState());
        useAuthStore.persist?.clearStorage?.();
        return { ok: true };
      },

      listRestorePoints: () => listRestorePoints(),
    }),
    {
      name: "devcloud-settings",
      onRehydrateStorage: () => (state) => {
        if (state) {
          const migrated = migrateSettings(state.settings);
          state.settings = migrated;
          syncSecurityStoreFromSettings(migrated);
          applyAllSettings(migrated);
        }
      },
    }
  )
);
