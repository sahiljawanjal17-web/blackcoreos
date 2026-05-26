import { listRestorePoints } from "./backupEngine";
import { clearAppCache } from "./storageEngine";

const DANGER_LOG_KEY = "devcloud_danger_logs";
const PENDING_DELETE_KEY = "devcloud_pending_delete";

export function getDangerLogs() {
  try {
    return JSON.parse(localStorage.getItem(DANGER_LOG_KEY) ?? "[]");
  } catch {
    return [];
  }
}

export function appendDangerLog(action, meta = {}) {
  const entry = {
    id: crypto.randomUUID(),
    action,
    at: new Date().toISOString(),
    device: navigator.userAgent.split(" ").slice(-2).join(" "),
    ...meta,
  };
  const logs = [entry, ...getDangerLogs()].slice(0, 50);
  localStorage.setItem(DANGER_LOG_KEY, JSON.stringify(logs));
  return entry;
}

export function getBackupStats() {
  const points = listRestorePoints();
  return {
    count: points.length,
    labels: points.map((p) => p.label),
  };
}

export function clearCacheOnly() {
  const n = clearAppCache();
  appendDangerLog("clear_cache", { entriesCleared: n });
  return n;
}

export function scheduleDataWipe(callback, graceMs = 10_000) {
  const executeAt = Date.now() + graceMs;
  localStorage.setItem(
    PENDING_DELETE_KEY,
    JSON.stringify({ executeAt, type: "wipe_all" })
  );
  appendDangerLog("schedule_wipe_all", { graceMs, executeAt });
  const timer = setTimeout(() => {
    localStorage.removeItem(PENDING_DELETE_KEY);
    callback();
    appendDangerLog("wipe_all_executed", {});
  }, graceMs);
  return { executeAt, cancel: () => clearTimeout(timer) };
}

export function cancelPendingWipe() {
  localStorage.removeItem(PENDING_DELETE_KEY);
  appendDangerLog("wipe_all_cancelled", {});
}

export function getPendingWipe() {
  try {
    const raw = localStorage.getItem(PENDING_DELETE_KEY);
    if (!raw) return null;
    const data = JSON.parse(raw);
    if (data.executeAt <= Date.now()) return null;
    return data;
  } catch {
    return null;
  }
}
