import { getBiometricSupport } from "./securityEngine";
import { isSessionAuthenticated } from "./bootSecurityEngine";

/** Resolved auth methods for UI — only enabled & supported methods. */
export function getResolvedAuthChain(settings) {
  const sec = settings?.security ?? {};
  const bio = getBiometricSupport();

  const chain = (sec.authChain ?? ["fingerprint", "password", "recovery"]).filter((m) => {
    if (m === "fingerprint") return sec.fingerprintEnabled && bio.fingerprint;
    if (m === "faceUnlock" || m === "faceLock") return sec.faceUnlock;
    if (m === "password") return sec.passwordEnabled || Boolean(sec.settingsPasswordHash);
    if (m === "recovery") return sec.backupCodesEnabled;
    return false;
  });

  if (!chain.length && sec.settingsPasswordHash) return ["password"];
  return chain;
}

export function requiresGlobalUnlock(settings) {
  if (!settings?.security?.settingsPasswordHash) return false;
  return (
    settings.security.passwordEnabled ||
    settings.security.requireAuthentication
  );
}

export function requiresSettingsUnlock(settings) {
  const sec = settings?.security ?? {};
  return Boolean(sec.settingsProtected && sec.settingsPasswordHash);
}

export function canAccessSettings(settings, isUnlockedFn) {
  if (!requiresSettingsUnlock(settings)) return true;
  return isUnlockedFn("settings");
}

export function canAccessApp(settings) {
  if (!requiresGlobalUnlock(settings)) return true;
  return isSessionAuthenticated();
}

export function detectDeviceLabel() {
  if (typeof navigator === "undefined") return "Unknown Device";
  const ua = navigator.userAgent;
  const os = ua.includes("Win")
    ? "Windows"
    : ua.includes("Mac")
    ? "macOS"
    : ua.includes("Linux")
    ? "Linux"
    : "Device";
  const browser = ua.includes("Edg/")
    ? "Edge"
    : ua.includes("Chrome")
    ? "Chrome"
    : ua.includes("Firefox")
    ? "Firefox"
    : ua.includes("Safari")
    ? "Safari"
    : "Browser";
  return `${os} • ${browser}`;
}
