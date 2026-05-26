import { balanceAppearanceColors, getPresetAppearance } from "./appearancePresets";

/**
 * Resolves conflicting settings when a single control changes.
 * Returns full next draft object.
 */
export function resolveSettingsDraft(draft, section, key, value) {
  const next = structuredClone(draft);
  next[section] = { ...next[section], [key]: value };

  if (section === "general") {
    if (key === "performanceMode" && value) {
      next.general.cinematicMotion = false;
      next.general.motionReduction = true;
      next.appearance.blurIntensity = Math.min(next.appearance.blurIntensity, 8);
      next.appearance.animationSpeed = Math.min(next.appearance.animationSpeed, 0.9);
      next.appearance.shadowIntensity = Math.min(next.appearance.shadowIntensity, 70);
      next.workspace.workspaceAnimations = false;
    }
    if (key === "cinematicMotion" && value) {
      next.general.performanceMode = false;
      next.general.motionReduction = false;
      next.general.animations = true;
    }
    if (key === "motionReduction" && value) {
      next.general.cinematicMotion = false;
      next.general.animations = false;
    }
    if (key === "animations" && value) {
      next.general.motionReduction = false;
    }
    if (key === "animations" && !value) {
      next.general.cinematicMotion = false;
    }
    if (key === "accessibility" && value) {
      next.general.accessibilityReducedFlash = true;
      if (next.general.cinematicMotion) next.general.cinematicMotion = false;
    }
    if (key === "compactMode" && value) {
      next.general.uiDensity = "compact";
    }
  }

  if (section === "appearance") {
    if (key === "visualPreset" && value !== "custom") {
      const preset = getPresetAppearance(value);
      if (preset) {
        next.appearance = { ...next.appearance, ...preset, visualPreset: value };
      }
    } else if (key !== "visualPreset") {
      next.appearance.visualPreset = "custom";
    }
    next.appearance = balanceAppearanceColors(next.appearance);
  }

  if (section === "workspace") {
    if (key === "compactWorkspace" && value) {
      next.workspace.fileDensity = "compact";
      next.workspace.tableSpacing = "compact";
    }
    if (key === "defaultView") {
      if (value === "split" && !next.workspace.previewPane) {
        next.workspace.previewPane = true;
      }
      next.workspace.memory = {
        ...next.workspace.memory,
        lastView: value,
      };
    }
    if (key === "defaultSort") {
      next.workspace.memory = {
        ...next.workspace.memory,
        lastSort: value,
      };
    }
  }

  return next;
}
