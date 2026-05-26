import { create } from "zustand";
import { ACCOUNT_KEYS, ALL_ACCOUNT_KEYS } from "../account/accountKeys";
import {
  defaultBackupMeta,
  defaultNotifications,
  defaultPrivacy,
  defaultSecurity,
  defaultTheme,
  emptyProfile,
} from "../account/accountDefaults";
import {
  buildBackupPayload,
  validateBackupPayload,
} from "../account/backupUtils";
import { buildCurrentSession } from "../account/deviceDetect";

function loadJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? { ...fallback, ...JSON.parse(raw) } : fallback;
  } catch {
    return fallback;
  }
}

function saveJson(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

export function hashPassword(password) {
  return btoa(`devcloud:${password}`);
}

function profilesEqual(a, b) {
  return JSON.stringify(a) === JSON.stringify(b);
}

function togglesEqual(a, b) {
  return JSON.stringify(a) === JSON.stringify(b);
}

const initialSessions = () => {
  const saved = loadJson(ACCOUNT_KEYS.sessions, null);
  if (saved?.length) return saved;
  return [buildCurrentSession()];
};

export const useAccountStore = create((set, get) => ({
  profile: loadJson(ACCOUNT_KEYS.profile, emptyProfile),
  profileDraft: null,

  security: loadJson(ACCOUNT_KEYS.security, defaultSecurity),
  privacy: loadJson(ACCOUNT_KEYS.privacy, defaultPrivacy),
  privacyDraft: null,

  notifications: loadJson(ACCOUNT_KEYS.notifications, defaultNotifications),
  notificationsDraft: null,

  theme: loadJson(ACCOUNT_KEYS.theme, defaultTheme),
  themeDraft: null,

  backupMeta: loadJson(ACCOUNT_KEYS.backup, defaultBackupMeta),
  sessions: initialSessions(),

  hydrated: true,

  initProfileDraft: () => {
    const { profile, profileDraft } = get();
    if (!profileDraft) set({ profileDraft: { ...profile } });
  },

  updateProfileDraft: (patch) => {
    set((s) => ({
      profileDraft: { ...(s.profileDraft ?? s.profile), ...patch },
    }));
  },

  isProfileDirty: () => {
    const { profile, profileDraft } = get();
    const draft = profileDraft ?? profile;
    return !profilesEqual(profile, draft);
  },

  resetProfileDraft: () => set({ profileDraft: { ...get().profile } }),

  saveProfile: async () => {
    const state = get();
    const draft = state.profileDraft ?? state.profile;
    saveJson(ACCOUNT_KEYS.profile, draft);
    set({ profile: { ...draft }, profileDraft: { ...draft } });
    return { ok: true };
  },

  setProfileImage: (dataUrl, field = "profilePhoto") => {
    get().updateProfileDraft({ [field]: dataUrl });
  },

  initPrivacyDraft: () => {
    if (!get().privacyDraft) set({ privacyDraft: { ...get().privacy } });
  },

  updatePrivacyDraft: (key, value) => {
    set((s) => ({
      privacyDraft: { ...(s.privacyDraft ?? s.privacy), [key]: value },
    }));
  },

  isPrivacyDirty: () => {
    const { privacy, privacyDraft } = get();
    return !togglesEqual(privacy, privacyDraft ?? privacy);
  },

  resetPrivacyDraft: () => set({ privacyDraft: { ...get().privacy } }),

  savePrivacy: () => {
    const draft = get().privacyDraft ?? get().privacy;
    saveJson(ACCOUNT_KEYS.privacy, draft);
    set({ privacy: { ...draft }, privacyDraft: { ...draft } });
    return { ok: true };
  },

  initNotificationsDraft: () => {
    if (!get().notificationsDraft) {
      set({ notificationsDraft: { ...get().notifications } });
    }
  },

  updateNotificationsDraft: (key, value) => {
    set((s) => ({
      notificationsDraft: {
        ...(s.notificationsDraft ?? s.notifications),
        [key]: value,
      },
    }));
  },

  isNotificationsDirty: () => {
    const { notifications, notificationsDraft } = get();
    return !togglesEqual(notifications, notificationsDraft ?? notifications);
  },

  resetNotificationsDraft: () =>
    set({ notificationsDraft: { ...get().notifications } }),

  saveNotifications: () => {
    const draft = get().notificationsDraft ?? get().notifications;
    saveJson(ACCOUNT_KEYS.notifications, draft);
    set({ notifications: { ...draft }, notificationsDraft: { ...draft } });
    return { ok: true };
  },

  updatePassword: async ({ newPassword }) => {
    const { security } = get();
    const hash = hashPassword(newPassword);
    const next = { ...security, passwordHash: hash };
    saveJson(ACCOUNT_KEYS.security, next);
    set({ security: next });
    return { ok: true, hadPassword: !!security.passwordHash };
  },

  toggleTwoFactor: () => {
    const next = {
      ...get().security,
      twoFactorEnabled: !get().security.twoFactorEnabled,
    };
    saveJson(ACCOUNT_KEYS.security, next);
    set({ security: next });
    return next.twoFactorEnabled;
  },

  revokeSession: (id) => {
    const sessions = get().sessions.filter(
      (s) => s.id !== id && !s.current
    );
    saveJson(ACCOUNT_KEYS.sessions, sessions);
    set({ sessions });
  },

  ensureCurrentSession: () => {
    const sessions = get().sessions;
    const hasCurrent = sessions.some((s) => s.current);
    if (hasCurrent) return;
    const next = [buildCurrentSession(), ...sessions];
    saveJson(ACCOUNT_KEYS.sessions, next);
    set({ sessions: next });
  },

  saveTheme: (theme) => {
    saveJson(ACCOUNT_KEYS.theme, theme);
    set({ theme, themeDraft: null });
  },

  updateThemeDraft: (patch) => {
    set((s) => ({
      themeDraft: { ...(s.themeDraft ?? s.theme), ...patch },
    }));
  },

  getEffectiveTheme: () => get().themeDraft ?? get().theme,

  createManualBackup: () => {
    const state = get();
    const payload = buildBackupPayload({
      profile: state.profile,
      security: state.security,
      privacy: state.privacy,
      notifications: state.notifications,
      theme: state.theme,
      backupMeta: state.backupMeta,
    });
    const meta = {
      ...state.backupMeta,
      lastBackupAt: new Date().toISOString(),
    };
    saveJson(ACCOUNT_KEYS.backup, meta);
    set({ backupMeta: meta });
    return payload;
  },

  restoreFromBackup: (payload) => {
    if (!validateBackupPayload(payload)) {
      return { ok: false, error: "Invalid backup file" };
    }
    saveJson(ACCOUNT_KEYS.profile, payload.profile);
    const security = {
      ...get().security,
      twoFactorEnabled: payload.security?.twoFactorEnabled ?? false,
    };
    saveJson(ACCOUNT_KEYS.security, security);
    saveJson(ACCOUNT_KEYS.privacy, payload.privacy);
    saveJson(ACCOUNT_KEYS.notifications, payload.notifications);
    saveJson(ACCOUNT_KEYS.theme, payload.theme ?? defaultTheme);
    set({
      profile: { ...emptyProfile, ...payload.profile },
      profileDraft: null,
      privacy: payload.privacy,
      privacyDraft: null,
      notifications: payload.notifications,
      notificationsDraft: null,
      theme: payload.theme ?? defaultTheme,
      themeDraft: null,
      security,
    });
    return { ok: true };
  },

  setBackupAutoEnabled: (enabled) => {
    const meta = { ...get().backupMeta, autoBackupEnabled: enabled };
    saveJson(ACCOUNT_KEYS.backup, meta);
    set({ backupMeta: meta });
  },

  deleteAllAccountData: () => {
    ALL_ACCOUNT_KEYS.forEach((key) => localStorage.removeItem(key));
    set({
      profile: { ...emptyProfile },
      profileDraft: null,
      security: { ...defaultSecurity },
      privacy: { ...defaultPrivacy },
      privacyDraft: null,
      notifications: { ...defaultNotifications },
      notificationsDraft: null,
      theme: { ...defaultTheme },
      themeDraft: null,
      backupMeta: { ...defaultBackupMeta },
      sessions: [buildCurrentSession()],
    });
  },
}));
