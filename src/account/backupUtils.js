import { ALL_ACCOUNT_KEYS } from "./accountKeys";

export function buildBackupPayload(stores) {
  return {
    version: 1,
    exportedAt: new Date().toISOString(),
    profile: stores.profile,
    security: { twoFactorEnabled: stores.security.twoFactorEnabled },
    privacy: stores.privacy,
    notifications: stores.notifications,
    theme: stores.theme,
    backupMeta: stores.backupMeta,
  };
}

export function validateBackupPayload(data) {
  if (!data || typeof data !== "object") return false;
  if (data.version !== 1) return false;
  if (!data.profile || typeof data.profile !== "object") return false;
  return true;
}

export function downloadBackupJson(payload, filename = "devcloud-backup.json") {
  const blob = new Blob([JSON.stringify(payload, null, 2)], {
    type: "application/json",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function clearAllAccountStorage() {
  ALL_ACCOUNT_KEYS.forEach((key) => localStorage.removeItem(key));
}
