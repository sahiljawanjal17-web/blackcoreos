import { useSecuritySessionStore } from "../stores/useSecuritySessionStore";

function isOwnerAuthenticated() {
  return (
    sessionStorage.getItem("security_authenticated") === "true" ||
    useSecuritySessionStore.getState().isUnlocked("security") ||
    useSecuritySessionStore.getState().isUnlocked("danger")
  );
}

/** Apply stealth / hidden / visibility DOM state */
export function applyPrivacyArchitecture(settings) {
  if (!settings) return;
  const p = settings.privacy ?? {};
  const sec = settings.security ?? {};
  const root = document.documentElement;
  const authed = isOwnerAuthenticated();

  const stealthActive = Boolean(p.stealthMode);
  const hiddenOwner = Boolean(p.hiddenOwnerMode);
  const hideAdmin = !authed || (hiddenOwner && !authed);
  const hideEditing = Boolean(p.hiddenEditingControls) && !authed;
  const hideMenus = Boolean(p.hiddenTripleDotMenus) && !authed;
  const privateWs = Boolean(p.privateWorkspaceMode);
  const secureView = Boolean(p.secureViewingMode);
  const hiddenStorage = Boolean(p.hiddenStorageProtection);
  const encrypted = Boolean(p.encryptedMode ?? p.dataEncryption);

  root.classList.toggle("stealth-mode", stealthActive);
  root.classList.toggle("hidden-owner-mode", hiddenOwner);
  root.classList.toggle("hide-admin-tools", hideAdmin || Boolean(p.hiddenAdminTools));
  root.classList.toggle("hide-editing-controls", hideEditing);
  root.classList.toggle("hide-triple-dot-menus", hideMenus);
  root.classList.toggle("private-workspace-mode", privateWs);
  root.classList.toggle("secure-viewing-mode", secureView);
  root.classList.toggle("hidden-storage-protected", hiddenStorage);
  root.classList.toggle("encrypted-mode", encrypted);

  root.dataset.profileVisibility = p.profileVisibility ?? "Private";
  root.dataset.activityVisibility = p.activityVisibility ?? "Only me";
  root.dataset.analytics = p.analytics ? "on" : "off";
  root.dataset.tracking = p.tracking ? "on" : "off";
  root.dataset.cloudSync = p.cloudSync ? "on" : "off";
  root.dataset.deviceAuth = p.deviceAuthorization ? "required" : "off";

  if (!p.analytics) {
    root.classList.add("analytics-off");
  } else {
    root.classList.remove("analytics-off");
  }

  window.__DEVCLOUD_PRIVACY__ = {
    ...p,
    ownerAuthenticated: authed,
    requireAuthForAdmin: sec.requireAuthentication || hiddenOwner,
  };
}
