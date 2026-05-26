import { languageToCode } from "./appearanceEngine";
import { applyMotionEngine } from "./motionEngine";

const DENSITY_MAP = {
  compact: { scale: 0.82, padding: 0.75, sidebar: 200 },
  comfortable: { scale: 1, padding: 1, sidebar: 220 },
  spacious: { scale: 1.12, padding: 1.2, sidebar: 248 },
};

export function applyGeneralEngine(root, general) {
  const density = DENSITY_MAP[general.uiDensity] ?? DENSITY_MAP.comfortable;
  const compact = general.compactMode || general.uiDensity === "compact";

  root.setAttribute("data-lang", languageToCode(general.language));
  root.setAttribute("data-timezone", general.timezone);
  root.setAttribute("data-date-format", general.dateFormat);
  root.setAttribute("data-density", general.uiDensity);

  root.style.setProperty("--density-scale", String(density.scale));
  root.style.setProperty("--padding-scale", String(density.padding));
  root.style.setProperty("--sidebar-width", `${density.sidebar}px`);
  root.style.setProperty("--hover-intensity", String(general.hoverIntensity / 100));
  root.style.setProperty("--cursor-glow", String(general.cursorGlowIntensity / 100));

  root.classList.toggle("compact-mode", compact);
  root.classList.toggle("performance-mode", general.performanceMode);
  root.classList.toggle("keyboard-shortcuts-enabled", general.keyboardShortcuts);
  root.classList.toggle("command-palette-enabled", general.commandPalette !== false);
  root.classList.toggle("accessibility-mode", general.accessibility);
  root.classList.toggle("a11y-large-text", general.accessibilityLargeText);
  root.classList.toggle("a11y-high-contrast", general.accessibilityHighContrast);
  root.classList.toggle("a11y-reduced-flash", general.accessibilityReducedFlash);
  root.classList.toggle(
    "reduce-motion",
    general.motionReduction || !general.animations
  );
  root.classList.toggle("animations-off", !general.animations);

  return density;
}

export function applyGeneralWithMotion(root, general, appearance) {
  applyGeneralEngine(root, general);
  return applyMotionEngine(root, general, appearance);
}
