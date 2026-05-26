import { applyPrivacyArchitecture } from "./privacyArchitecture";
import { requiresGlobalUnlock } from "./securityPolicy";
import { appendSecurityLog, syncSecurityArchitecture } from "./securityArchitecture";
import { useSecuritySessionStore } from "../stores/useSecuritySessionStore";
import { useSettingsStore } from "../stores/useSettingsStore";

export function isSessionAuthenticated() {
  return sessionStorage.getItem("security_authenticated") === "true";
}

export function hasMasterPassword(settings) {
  return Boolean(settings?.security?.settingsPasswordHash);
}

/** Returns whether the app must show the global unlock gate before workspace. */
export function needsGlobalUnlock(settings) {
  if (!settings) return false;
  if (!hasMasterPassword(settings)) return false;
  if (!requiresGlobalUnlock(settings)) return false;
  return !isSessionAuthenticated();
}

export function needsWorkspacePrivacyUnlock(settings) {
  if (!settings?.privacy?.privateWorkspaceMode) return false;
  return !isSessionAuthenticated();
}

/**
 * Run once after settings store hydrates.
 * Locks session and logs boot state when protection is active.
 */
export function runBootSecurityCheck(settings) {
  if (!settings) return { locked: false, requireAuth: false };

  syncSecurityArchitecture(settings);

  const mustUnlock = needsGlobalUnlock(settings);
  if (mustUnlock) {
    useSecuritySessionStore.setState({ globallyLocked: true });
    appendSecurityLog({
      type: "info",
      method: "boot",
      message: "Protected session locked on startup",
    });
    return { locked: true, requireAuth: true };
  }

  if (isSessionAuthenticated()) {
    useSecuritySessionStore.getState().unlockGlobal();
    applyPrivacyArchitecture(settings);
    appendSecurityLog({
      type: "success",
      method: "boot",
      message: "Session restored from authenticated state",
    });
  }

  applyPrivacyArchitecture(settings);
  return { locked: false, requireAuth: false };
}

export function waitForSettingsHydration() {
  return new Promise((resolve) => {
    if (useSettingsStore.persist.hasHydrated()) {
      resolve(useSettingsStore.getState().settings);
      return;
    }
    const unsub = useSettingsStore.persist.onFinishHydration(() => {
      unsub();
      resolve(useSettingsStore.getState().settings);
    });
  });
}
