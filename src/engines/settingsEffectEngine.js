import { applyAppearance, languageToCode } from "./appearanceEngine";
import { applyGeneralWithMotion } from "./generalEngine";
import { applyPrivacyArchitecture } from "./privacyArchitecture";
import { syncSecurityArchitecture } from "./securityArchitecture";
import { applyWorkspaceEngine } from "./workspaceEngine";

/**
 * Applies the full settings object to the live DOM / document.
 * Called on init, draft updates, and save.
 */
export function applyAllSettings(settings) {
  if (!settings) return;

  const { general, appearance, workspace } = settings;
  const root = document.documentElement;

  applyGeneralWithMotion(root, general, appearance);
  applyAppearance(appearance, general);
  applyWorkspaceEngine(root, workspace);

  root.setAttribute("data-lang", languageToCode(general.language));

  applyPrivacyArchitecture(settings);
  syncSecurityArchitecture(settings);

  window.__DEVCLOUD_SETTINGS__ = settings;
}
