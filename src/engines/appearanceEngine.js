import { balanceAppearanceColors } from "./appearancePresets";

const LANG_MAP = {
  English: "en",
  Spanish: "es",
  Hindi: "hi",
  French: "fr",
};

export function languageToCode(language) {
  return LANG_MAP[language] ?? "en";
}

/** Apply neon theme + typography CSS variables */
export function applyAppearance(appearance, general) {
  const root = document.documentElement;
  const balanced = balanceAppearanceColors(appearance);
  const perf = general?.performanceMode;
  const motionBlurScale = parseFloat(
    getComputedStyle(root).getPropertyValue("--motion-blur-scale") || "1"
  );
  const motionGlowScale = parseFloat(
    getComputedStyle(root).getPropertyValue("--motion-glow-scale") || "1"
  );

  let blur = balanced.blurIntensity * motionBlurScale;
  if (perf) blur = Math.min(blur, 6);
  const shadow = perf
    ? balanced.shadowIntensity * 0.5 * motionGlowScale
    : balanced.shadowIntensity * motionGlowScale;

  const borderGlow = Math.min(
    balanced.borderGlow * motionGlowScale,
    general?.accessibilityHighContrast ? 0.5 : 0.9
  );

  root.style.setProperty("--neon-primary", balanced.primaryNeon);
  root.style.setProperty("--neon-secondary", balanced.secondaryNeon);
  root.style.setProperty("--neon-accent", balanced.accentGlow);
  root.style.setProperty("--card-bg", balanced.cardBackground);
  root.style.setProperty("--sidebar-bg", balanced.sidebarColor);
  root.style.setProperty("--workspace-bg", balanced.workspaceBackground);
  root.style.setProperty("--dashboard-bg", balanced.dashboardBackground);
  root.style.setProperty("--glass-blur", `${blur}px`);
  root.style.setProperty("--glass-alpha", String(balanced.glassTransparency));
  root.style.setProperty("--border-glow", String(borderGlow));
  root.style.setProperty("--shadow-intensity", String(shadow / 100));
  root.style.setProperty(
    "--anim-speed",
    getComputedStyle(root).getPropertyValue("--motion-anim-speed") ||
      String(balanced.animationSpeed)
  );
  root.style.setProperty(
    "--transition-speed",
    getComputedStyle(root).getPropertyValue("--motion-transition-speed") ||
      String(balanced.transitionSpeed)
  );
  root.style.setProperty("--font-family", balanced.fontFamily);
  root.style.setProperty("--font-size", `${balanced.fontSize}px`);
  root.style.setProperty("--icon-scale", String(balanced.iconSize));
  root.style.setProperty("--border-radius", `${balanced.borderRadius}px`);
  root.style.setProperty(
    "--appearance-hover-intensity",
    getComputedStyle(root).getPropertyValue("--motion-hover") ||
      String(balanced.hoverIntensity / 100)
  );

  root.style.fontFamily = balanced.fontFamily;
  root.style.fontSize = `${balanced.fontSize}px`;
  root.style.backgroundColor = balanced.dashboardBackground;
  root.dataset.visualPreset = balanced.visualPreset ?? "custom";

  if (general) {
    const hover =
      getComputedStyle(root).getPropertyValue("--motion-hover") ||
      String(general.hoverIntensity / 100);
    const cursor =
      getComputedStyle(root).getPropertyValue("--motion-cursor-glow") ||
      String(general.cursorGlowIntensity / 100);
    root.style.setProperty("--hover-intensity", hover);
    root.style.setProperty("--cursor-glow", cursor);
  }

  return balanced;
}
