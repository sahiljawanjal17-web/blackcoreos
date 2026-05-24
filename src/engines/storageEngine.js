const CACHE_KEY = "devcloud-app-cache";

export function calculateWorkspaceStorageGb(workspaces) {
  try {
    const bytes = new Blob([JSON.stringify(workspaces ?? {})]).size;
    return Math.round((bytes / (1024 * 1024 * 1024)) * 100) / 100;
  } catch {
    return 0;
  }
}

export function clearAppCache() {
  const keys = [];
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i);
    if (k?.startsWith("devcloud-cache-")) keys.push(k);
  }
  keys.forEach((k) => localStorage.removeItem(k));
  sessionStorage.removeItem(CACHE_KEY);
  return keys.length;
}

export function enforceUploadLimit(fileSizeBytes, limitMb) {
  const max = limitMb * 1024 * 1024;
  return fileSizeBytes <= max;
}

export function runTrashCleanup(workspaces, maxAgeDays) {
  const cutoff = Date.now() - maxAgeDays * 24 * 60 * 60 * 1000;
  const cleaned = {};
  for (const [key, ws] of Object.entries(workspaces ?? {})) {
    if (!ws.trash) {
      cleaned[key] = ws;
      continue;
    }
    const trash = ws.trash.filter((t) => new Date(t.deletedAt).getTime() > cutoff);
    cleaned[key] = { ...ws, trash };
  }
  return cleaned;
}
