import { defaultSettings } from "../stores/useSettingsStore";
import { downloadJson } from "../utils/download";

const RESTORE_KEY = "devcloud-restore-points";

export function listRestorePoints() {
  try {
    return JSON.parse(localStorage.getItem(RESTORE_KEY) ?? "[]");
  } catch {
    return [];
  }
}

export function createRestorePoint(label, payload) {
  const points = listRestorePoints();
  const point = {
    id: crypto.randomUUID(),
    label: label || `Restore ${new Date().toLocaleString()}`,
    createdAt: new Date().toISOString(),
    payload,
  };
  const next = [point, ...points].slice(0, 20);
  localStorage.setItem(RESTORE_KEY, JSON.stringify(next));
  return point;
}

export function restoreFromPoint(id) {
  const point = listRestorePoints().find((p) => p.id === id);
  return point?.payload ?? null;
}

export function exportFullBackup(settings, workspaces, themes) {
  return {
    version: "3.2.1",
    exportedAt: new Date().toISOString(),
    settings,
    workspaces,
    themes,
  };
}

export function validateImportPayload(data) {
  if (!data || typeof data !== "object") return { ok: false, error: "Invalid JSON" };
  if (data.settings && typeof data.settings !== "object") {
    return { ok: false, error: "Missing settings object" };
  }
  return { ok: true, data };
}

export function downloadSettingsBackup(settings) {
  downloadJson(`devcloud-settings-${Date.now()}.json`, settings);
}

export function downloadWorkspacesBackup(workspaces) {
  downloadJson(`devcloud-workspaces-${Date.now()}.json`, workspaces);
}

export function downloadFullBackup(settings, workspaces) {
  downloadJson(
    `devcloud-backup-${Date.now()}.json`,
    exportFullBackup(settings, workspaces, null)
  );
}

export function mergeImportedSettings(parsed) {
  const base = structuredClone(defaultSettings);
  return deepMerge(base, parsed.settings ?? parsed);
}

function deepMerge(target, source) {
  const out = { ...target };
  for (const key of Object.keys(source)) {
    if (
      source[key] &&
      typeof source[key] === "object" &&
      !Array.isArray(source[key]) &&
      target[key]
    ) {
      out[key] = deepMerge(target[key], source[key]);
    } else {
      out[key] = source[key];
    }
  }
  return out;
}
