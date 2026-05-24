const VALID = new Set([
  "general",
  "appearance",
  "security",
  "privacy",
  "notifications",
  "workspace",
  "storage",
  "backup",
  "import-export",
  "account",
  "system",
  "danger",
]);

export function isValidSettingsSection(id) {
  return VALID.has(id);
}

export function parseSettingsHash() {
  const match = window.location.hash.match(/^#settings\/([a-z-]+)/);
  const id = match?.[1];
  return id && VALID.has(id) ? id : null;
}

export function setSettingsHash(section) {
  const next = `#settings/${section}`;
  if (window.location.hash !== next) {
    window.location.hash = next;
  }
}

export function clearSettingsHash() {
  if (window.location.hash.startsWith("#settings")) {
    history.replaceState(null, "", window.location.pathname + window.location.search);
  }
}
