import {
  getBiometricSupport,
  getEncryptionStatus,
} from "./securityEngine";
import { detectDeviceLabel, getResolvedAuthChain } from "./securityPolicy";
import { useNotificationStore } from "../stores/useNotificationStore";
import { useSecuritySessionStore } from "../stores/useSecuritySessionStore";
import { useSecurityStore } from "../stores/useSecurityStore";

const LOCKOUT_MS = 5 * 60 * 1000;
const MAX_FAILURES = 5;

export function appendSecurityLog(entry) {
  const log = {
    id: crypto.randomUUID(),
    at: new Date().toISOString(),
    ...entry,
  };
  useSecurityStore.setState((s) => ({
    securityEventLog: [log, ...(s.securityEventLog ?? [])].slice(0, 100),
    recentActivity: [
      {
        type: entry.type === "success" ? "success" : entry.type === "failed" ? "failed_attempt" : "info",
        timestamp: Date.now(),
        method: entry.method ?? entry.action ?? "system",
        message: entry.message,
      },
      ...s.recentActivity,
    ].slice(0, 50),
  }));
  return log;
}

export function recordFailedAuth(method = "password") {
  const store = useSecurityStore.getState();
  const failures = store.failedAttempts + 1;
  const patch = { failedAttempts: failures };
  if (failures >= MAX_FAILURES) {
    patch.lockoutUntil = Date.now() + LOCKOUT_MS;
    appendSecurityLog({
      type: "lockout",
      method,
      message: "Temporary lockout after failed attempts",
    });
    const settings = window.__DEVCLOUD_SETTINGS__;
    if (settings?.security?.suspiciousActivity) {
      useNotificationStore.getState().push({
        type: "security",
        title: "Security Lockout",
        message: "Too many failed attempts. Try again in 5 minutes.",
      });
    }
  } else {
    appendSecurityLog({ type: "failed", method, message: "Authentication failed" });
  }
  useSecurityStore.setState(patch);
  useSecuritySessionStore.setState((s) => ({
    failedAttempts: s.failedAttempts + 1,
  }));
}

export function recordSuccessfulAuth(method = "password") {
  useSecurityStore.setState({ failedAttempts: 0, lockoutUntil: null });
  useSecuritySessionStore.setState({ failedAttempts: 0 });
  appendSecurityLog({ type: "success", method, message: "Authentication succeeded" });
  const settings = window.__DEVCLOUD_SETTINGS__;
  if (settings?.security?.loginAlerts) {
    useNotificationStore.getState().push({
      type: "security",
      title: "Authenticated",
      message: `Access granted via ${method}`,
      duration: 2500,
    });
  }
}

export function isLockedOut() {
  const { lockoutUntil } = useSecurityStore.getState();
  if (!lockoutUntil) return false;
  if (Date.now() >= lockoutUntil) {
    useSecurityStore.setState({ lockoutUntil: null, failedAttempts: 0 });
    return false;
  }
  return true;
}

export function getLockoutRemainingMs() {
  const { lockoutUntil } = useSecurityStore.getState();
  if (!lockoutUntil) return 0;
  return Math.max(0, lockoutUntil - Date.now());
}

/** Propagate master password + security config globally */
export function syncSecurityArchitecture(settings) {
  if (!settings) return;
  const sec = settings.security ?? {};
  const privacy = settings.privacy ?? {};
  const bio = getBiometricSupport();
  const enc = getEncryptionStatus(sec, privacy);

  const chain = getResolvedAuthChain({ security: sec, privacy });

  useSecurityStore.setState({
    passwordEnabled: sec.passwordEnabled ?? Boolean(sec.settingsPasswordHash),
    passwordHash: sec.settingsPasswordHash ?? "",
    fingerprintEnabled: sec.fingerprintEnabled && bio.fingerprint,
    faceLockEnabled: sec.faceUnlock && bio.face,
    sessionTimeout: sec.sessionTimeout ?? "30 minutes",
    autoLock: sec.autoLock !== false,
    recoveryEmail: sec.recoveryEmail ?? "",
    recoveryCodes: sec.recoveryCodes ?? [],
    allowSkip: sec.allowSkip === true,
    requireAuthentication: Boolean(sec.requireAuthentication),
    authMethods: chain,
    hiddenOwnerMode: Boolean(privacy.hiddenOwnerMode),
    stealthMode: Boolean(privacy.stealthMode),
    hiddenEditingControls: Boolean(privacy.hiddenEditingControls),
    hiddenAdminTools: Boolean(privacy.hiddenAdminTools),
    hiddenTripleDotMenus: Boolean(privacy.hiddenTripleDotMenus),
    privateWorkspaceMode: Boolean(privacy.privateWorkspaceMode),
    secureViewingMode: Boolean(privacy.secureViewingMode),
    hiddenStorageProtection: Boolean(privacy.hiddenStorageProtection),
    encryptionStatus: enc,
  });

  window.__DEVCLOUD_SECURITY__ = {
    settings: sec,
    encryption: enc,
    biometric: bio,
    chain,
  };
}

export async function setMasterPassword(password) {
  const { hashPassword, validateMasterPassword } = await import("./securityEngine");
  const errors = validateMasterPassword(password);
  if (errors.length) return { ok: false, errors };

  const hash = await hashPassword(password);
  useSecurityStore.setState({
    passwordHash: hash,
    passwordEnabled: true,
  });
  appendSecurityLog({ type: "success", method: "password", message: "Master password updated" });
  return { ok: true, hash };
}

export function detectCurrentDevice() {
  return {
    id: "current-device",
    label: detectDeviceLabel(),
    current: true,
  };
}

export function trustCurrentDevice(name) {
  const label = name?.trim() || detectDeviceLabel();
  const store = useSecurityStore.getState();
  const existing = store.trustedDevices.find(
    (d) => d.id === "current-device" || d.current
  );
  if (existing) {
    useSecurityStore.setState({
      trustedDevices: store.trustedDevices.map((d) =>
        d.id === existing.id
          ? { ...d, name: label, lastSeen: new Date().toISOString(), current: true }
          : d
      ),
    });
    appendSecurityLog({ type: "info", method: "device", message: `Updated trusted device: ${label}` });
    return existing;
  }
  const device = {
    id: crypto.randomUUID(),
    name: label,
    trustedAt: new Date().toISOString(),
    lastSeen: new Date().toISOString(),
    current: true,
    suspicious: false,
  };
  useSecurityStore.getState().addTrustedDevice(device);
  appendSecurityLog({ type: "info", method: "device", message: `Trusted device: ${label}` });
  return device;
}
