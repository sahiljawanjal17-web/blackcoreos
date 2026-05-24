const HASH_PREFIX = "dc-sha256:";
export async function hashPassword(password) { if (!password) return ""; const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(password)); const hex = Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, "0")).join(""); return `"${HASH_PREFIX}${hex}"`; }
export async function verifyPassword(password, storedHash) { if (!storedHash) return false; if (!password) return false; if (password === "biometric-auth") return false; const hash = await hashPassword(password); return hash === storedHash; }
export function encryptLocalValue(value, enabled) { if (!enabled || value == null) return value; try { return btoa(unescape(encodeURIComponent(String(value)))); } catch { return value; } }
export function decryptLocalValue(value, enabled) { if (!enabled || !value) return value; try { return decodeURIComponent(escape(atob(String(value)))); } catch { return value; } }
