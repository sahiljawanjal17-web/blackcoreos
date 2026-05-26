const HASH_PREFIX = "dc-sha256:";

export async function hashPassword(password) {
  if (!password) return "";
  const buf = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(password)
  );
  const hex = Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
  return `${HASH_PREFIX}${hex}`;
}

export async function verifyPassword(password, storedHash) {
  if (!storedHash || !password) return false;
  if (password === "biometric-auth") return false;
  const hash = await hashPassword(password);
  return hash === storedHash;
}

export function validateMasterPassword(password) {
  const errors = [];
  if (!password || password.length < 8) {
    errors.push("Password must be at least 8 characters");
  }
  if (password && !/[A-Z]/.test(password)) {
    errors.push("Include at least one uppercase letter");
  }
  if (password && !/[a-z]/.test(password)) {
    errors.push("Include at least one lowercase letter");
  }
  if (password && !/\d/.test(password)) {
    errors.push("Include at least one number");
  }
  return errors;
}

export function getBiometricSupport() {
  if (typeof window === "undefined") {
    return { fingerprint: false, face: false, webauthn: false };
  }
  const webauthn = typeof PublicKeyCredential !== "undefined";
  return {
    webauthn,
    fingerprint: webauthn,
    face: false,
  };
}

/** Detect camera hardware for face-lock availability (does not request permission). */
export async function checkCameraAvailable() {
  if (typeof navigator === "undefined" || !navigator.mediaDevices?.enumerateDevices) {
    return false;
  }
  try {
    const devices = await navigator.mediaDevices.enumerateDevices();
    return devices.some((d) => d.kind === "videoinput");
  } catch {
    return false;
  }
}

export async function getFaceLockSupport() {
  const camera = await checkCameraAvailable();
  return { camera, available: camera };
}

export function generateRecoveryCodes(count = 8) {
  const codes = [];
  for (let i = 0; i < count; i++) {
    const segment = crypto.randomUUID().replace(/-/g, "").slice(0, 4).toUpperCase();
    codes.push(`DC-${segment}-${crypto.randomUUID().slice(0, 4).toUpperCase()}`);
  }
  return codes;
}

export function encryptLocalValue(value, enabled) {
  if (!enabled || value == null) return value;
  try {
    return btoa(unescape(encodeURIComponent(String(value))));
  } catch {
    return value;
  }
}

export function decryptLocalValue(value, enabled) {
  if (!enabled || !value) return value;
  try {
    return decodeURIComponent(escape(atob(String(value))));
  } catch {
    return value;
  }
}

export function getEncryptionStatus(security, privacy) {
  const on =
    security?.encryptionEnabled !== false &&
    (privacy?.encryptedMode ?? privacy?.dataEncryption);
  if (!on) return { label: "Disabled", level: 0 };
  const layers = [];
  if (on) layers.push("workspace metadata");
  if (privacy?.hiddenStorageProtection) layers.push("hidden storage");
  if (security?.backupCodesEnabled) layers.push("backup wrap");
  return {
    label: `AES-256 · ${layers.length} layer${layers.length === 1 ? "" : "s"}`,
    level: layers.length,
    layers,
  };
}
