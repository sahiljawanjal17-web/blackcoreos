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
  const perf = general?.performanceMode;
  const blur = perf ? Math.min(appearance.blurIntensity, 6) : appearance.blurIntensity;
  const shadow = perf ? appearance.shadowIntensity * 0.5 : appearance.shadowIntensity;

  root.style.setProperty("--neon-primary", appearance.primaryNeon);
  root.style.setProperty("--neon-secondary", appearance.secondaryNeon);
  root.style.setProperty("--neon-accent", appearance.accentGlow);
  root.style.setProperty("--card-bg", appearance.cardBackground);
  root.style.setProperty("--sidebar-bg", appearance.sidebarColor);
  root.style.setProperty("--workspace-bg", appearance.workspaceBackground);
  root.style.setProperty("--dashboard-bg", appearance.dashboardBackground);
  root.style.setProperty("--glass-blur", `${blur}px`);
  root.style.setProperty("--glass-alpha", String(appearance.glassTransparency));
  root.style.setProperty("--border-glow", String(appearance.borderGlow));
  root.style.setProperty("--shadow-intensity", String(shadow / 100));
  root.style.setProperty("--anim-speed", String(appearance.animationSpeed));
  root.style.setProperty("--transition-speed", String(appearance.transitionSpeed));
  root.style.setProperty("--font-family", appearance.fontFamily);
  root.style.setProperty("--font-size", `${appearance.fontSize}px`);
  root.style.setProperty("--icon-scale", String(appearance.iconSize));
  root.style.setProperty("--border-radius", `${appearance.borderRadius}px`);
  root.style.setProperty(
    "--appearance-hover-intensity",
    String(appearance.hoverIntensity / 100)
  );

  root.style.fontFamily = appearance.fontFamily;
  root.style.fontSize = `${appearance.fontSize}px`;
  root.style.backgroundColor = appearance.dashboardBackground;

  if (general) {
    root.style.setProperty("--hover-intensity", String(general.hoverIntensity / 100));
    root.style.setProperty("--cursor-glow", String(general.cursorGlowIntensity / 100));
  }
}
