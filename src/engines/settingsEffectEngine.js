import { applyAppearance, languageToCode } from "./appearanceEngine";

/**
 * Applies the full settings object to the live DOM / document.
 * Called on init, draft updates, and save.
 */
export function applyAllSettings(settings) {
  if (!settings) return;

  const { general, appearance, workspace, privacy } = settings;
  const root = document.documentElement;

  applyAppearance(appearance, general);

  root.setAttribute("data-lang", languageToCode(general.language));
  root.setAttribute("data-timezone", general.timezone);
  root.setAttribute("data-date-format", general.dateFormat);
  root.setAttribute("data-density", general.uiDensity);
  root.setAttribute("data-workspace-view", workspace.defaultView);
  root.setAttribute("data-table-spacing", workspace.tableSpacing);
  root.setAttribute("data-file-density", workspace.fileDensity);
  root.setAttribute("data-icon-scale", String(workspace.iconScale));

  root.classList.toggle("compact-mode", general.compactMode);
  root.classList.toggle("performance-mode", general.performanceMode);
  root.classList.toggle(
    "reduce-motion",
    general.motionReduction || !general.animations
  );
  root.classList.toggle("animations-off", !general.animations);
  root.classList.toggle("workspace-animations-off", !workspace.workspaceAnimations);
  root.classList.toggle("accessibility-mode", general.accessibility);
  root.classList.toggle("private-mode", privacy.privateMode);
  root.classList.toggle("private-workspace-mode", privacy.privateWorkspaceMode);
  root.classList.toggle("compact-workspace", workspace.compactWorkspace);

  root.style.scrollBehavior = general.smoothScrolling ? "smooth" : "auto";

  if (!general.startupAnimation) {
    root.classList.add("skip-startup");
  } else {
    root.classList.remove("skip-startup");
  }

  // Apply keyboard shortcuts setting
  root.classList.toggle("keyboard-shortcuts-enabled", general.keyboardShortcuts);

  document.body.style.cursor =
    general.cursorGlowIntensity > 50 ? "default" : "default";

  window.__DEVCLOUD_SETTINGS__ = settings;
}
