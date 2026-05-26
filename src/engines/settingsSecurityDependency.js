/** Security + privacy setting conflict resolution */
export function resolveSecurityPrivacyDraft(draft, section, key, value) {
  const next = structuredClone(draft);

  if (section === "security") {
    next.security = { ...next.security, [key]: value };

    if (key === "settingsPasswordHash" && value) {
      next.security.passwordEnabled = true;
      next.security.settingsProtected = true;
    }
    if (key === "passwordEnabled" && !value) {
      next.security.settingsPasswordHash = "";
      next.security.settingsProtected = false;
      next.security.fingerprintEnabled = false;
      next.security.faceUnlock = false;
      next.security.biometric = false;
    }
    if (key === "settingsProtected" && value && !next.security.settingsPasswordHash) {
      next.security.settingsProtected = false;
    }
    if (key === "requireAuthentication" && value) {
      next.security.allowSkip = false;
    }
    if (key === "fingerprintEnabled" && value) {
      const bio = typeof PublicKeyCredential !== "undefined";
      const hasPassword = Boolean(next.security.settingsPasswordHash);
      if (!bio || !hasPassword) next.security.fingerprintEnabled = false;
    }
    if (key === "faceUnlock" && value) {
      const hasPassword = Boolean(next.security.settingsPasswordHash);
      if (!hasPassword) next.security.faceUnlock = false;
    }
    if (key === "encryptionEnabled" || key === "backupCodesEnabled") {
      next.privacy = {
        ...next.privacy,
        encryptedMode: next.security.encryptionEnabled !== false,
      };
    }
  }

  if (section === "privacy") {
    next.privacy = { ...next.privacy, [key]: value };

    if (key === "encryptedMode" || key === "dataEncryption") {
      next.security = {
        ...next.security,
        encryptionEnabled: Boolean(value),
      };
    }
    if (key === "stealthMode" && value) {
      next.privacy.hiddenEditingControls = true;
      next.privacy.hiddenTripleDotMenus = true;
    }
    if (key === "hiddenOwnerMode" && value) {
      next.privacy.hiddenAdminTools = true;
      next.security.requireAuthentication = true;
    }
    if (key === "cloudSync" && value && next.privacy.hiddenStorageProtection) {
      next.privacy.cloudSyncRespectHidden = true;
    }
  }

  return next;
}
