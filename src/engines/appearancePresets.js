export const VISUAL_PRESETS = {
  "developer-dark": {
    label: "Developer Dark",
    primaryNeon: "#00bfff",
    secondaryNeon: "#7de3ff",
    accentGlow: "#aa3bff",
    cardBackground: "#0a0f1e",
    sidebarColor: "#050816",
    workspaceBackground: "#050816",
    dashboardBackground: "#050816",
    blurIntensity: 12,
    glassTransparency: 0.82,
    borderGlow: 0.35,
    shadowIntensity: 100,
    animationSpeed: 1,
    transitionSpeed: 1,
    hoverIntensity: 100,
    borderRadius: 16,
  },
  "cyber-neon": {
    label: "Cyber Neon",
    primaryNeon: "#00f5ff",
    secondaryNeon: "#ff3eb5",
    accentGlow: "#39ff14",
    cardBackground: "#080c18",
    sidebarColor: "#04060f",
    workspaceBackground: "#060a14",
    dashboardBackground: "#04060f",
    blurIntensity: 14,
    glassTransparency: 0.78,
    borderGlow: 0.55,
    shadowIntensity: 120,
    animationSpeed: 1.15,
    transitionSpeed: 1.1,
    hoverIntensity: 110,
    borderRadius: 14,
  },
  "stealth-mode": {
    label: "Stealth Mode",
    primaryNeon: "#4a6a8a",
    secondaryNeon: "#6d8fa8",
    accentGlow: "#3d5a70",
    cardBackground: "#0c1018",
    sidebarColor: "#080a10",
    workspaceBackground: "#080a10",
    dashboardBackground: "#06080c",
    blurIntensity: 8,
    glassTransparency: 0.9,
    borderGlow: 0.18,
    shadowIntensity: 40,
    animationSpeed: 0.85,
    transitionSpeed: 0.9,
    hoverIntensity: 45,
    borderRadius: 12,
  },
  "minimal-glass": {
    label: "Minimal Glass",
    primaryNeon: "#5eb8e8",
    secondaryNeon: "#9ecae8",
    accentGlow: "#7eb8d4",
    cardBackground: "#0e1420",
    sidebarColor: "#0a0f18",
    workspaceBackground: "#0c121c",
    dashboardBackground: "#0a0f18",
    blurIntensity: 10,
    glassTransparency: 0.92,
    borderGlow: 0.22,
    shadowIntensity: 55,
    animationSpeed: 0.95,
    transitionSpeed: 0.95,
    hoverIntensity: 60,
    borderRadius: 20,
  },
  "hyper-cinematic": {
    label: "Hyper Cinematic",
    primaryNeon: "#00e5ff",
    secondaryNeon: "#b388ff",
    accentGlow: "#ff6bcb",
    cardBackground: "#0a0818",
    sidebarColor: "#050510",
    workspaceBackground: "#070512",
    dashboardBackground: "#050510",
    blurIntensity: 18,
    glassTransparency: 0.72,
    borderGlow: 0.65,
    shadowIntensity: 140,
    animationSpeed: 1.35,
    transitionSpeed: 1.25,
    hoverIntensity: 130,
    borderRadius: 18,
  },
  "ultra-glow": {
    label: "Ultra Glow",
    primaryNeon: "#00bfff",
    secondaryNeon: "#7de3ff",
    accentGlow: "#00ffff",
    cardBackground: "#0a0f22",
    sidebarColor: "#050816",
    workspaceBackground: "#050816",
    dashboardBackground: "#050816",
    blurIntensity: 16,
    glassTransparency: 0.75,
    borderGlow: 0.85,
    shadowIntensity: 160,
    animationSpeed: 1.2,
    transitionSpeed: 1.15,
    hoverIntensity: 150,
    borderRadius: 16,
  },
};

export function getPresetAppearance(presetId) {
  return VISUAL_PRESETS[presetId] ?? null;
}

function hexToRgb(hex) {
  const h = hex.replace("#", "");
  const n = parseInt(h.length === 3 ? h.split("").map((c) => c + c).join("") : h, 16);
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
}

function luminance(hex) {
  const { r, g, b } = hexToRgb(hex);
  const [rs, gs, bs] = [r, g, b].map((c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * rs + 0.7152 * gs + 0.0722 * bs;
}

/** Prevent unreadable neon combos and extreme glow */
export function balanceAppearanceColors(appearance) {
  const next = { ...appearance };
  const primaryL = luminance(next.primaryNeon);
  const secondaryL = luminance(next.secondaryNeon);

  if (Math.abs(primaryL - secondaryL) < 0.08) {
    next.secondaryNeon =
      primaryL > 0.5 ? "#5a8aaa" : "#7de3ff";
  }

  next.borderGlow = Math.min(Math.max(next.borderGlow, 0.1), 0.9);
  next.blurIntensity = Math.min(Math.max(next.blurIntensity, 4), 22);
  next.glassTransparency = Math.min(Math.max(next.glassTransparency, 0.55), 0.98);
  next.shadowIntensity = Math.min(Math.max(next.shadowIntensity, 20), 180);
  next.animationSpeed = Math.min(Math.max(next.animationSpeed, 0.5), 1.6);
  next.transitionSpeed = Math.min(Math.max(next.transitionSpeed, 0.5), 1.6);
  next.hoverIntensity = Math.min(Math.max(next.hoverIntensity, 0), 150);
  next.fontSize = Math.min(Math.max(next.fontSize, 12), 20);
  next.borderRadius = Math.min(Math.max(next.borderRadius, 8), 28);

  return next;
}

export function isAppearanceReadable(appearance) {
  const cardL = luminance(appearance.cardBackground);
  const textL = luminance(appearance.secondaryNeon);
  return Math.abs(cardL - textL) > 0.15;
}
