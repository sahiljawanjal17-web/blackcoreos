export const defaultSettings = {
  language: "en",
  timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
  dateFormat: "MM/DD/YYYY",
  animations: true,
  startupAnimation: true,
  reduceMotion: false,
  hoverIntensity: 1,
  transitionSpeed: 0.3,
  animationSpeed: 1,

  primaryNeonColor: "#00bfff",
  secondaryNeonColor: "#39ff14",
  accentGlow: "#ff6b6b",
  cardBackground: "rgba(5, 8, 22, 0.6)",
  sidebarColor: "rgba(5, 8, 22, 0.8)",
  workspaceBackground: "#050816",
  blurIntensity: 20,
  glassTransparency: 0.6,
  borderGlow: "rgba(0, 191, 255, 0.35)",
  shadowIntensity: 1,
  roundedCorners: "12px",
  fontFamily: "Inter, system-ui, sans-serif",
  fontSize: 14,

  uiDensity: "comfortable",

  defaultView: "grid",
  fileDensity: "medium",
  tableSpacing: "medium",
  defaultSort: "name",
  iconScale: 1,
  autoSave: true,
  previewPane: true,
  compactWorkspace: false,
  workspaceAnimations: true,

  compressionEnabled: true,
  versionHistoryEnabled: true,
  autoDeleteTempFiles: true,

  autoBackupEnabled: true,
  backupFrequency: "daily",
  lastBackup: null,

  privateMode: false,
  hiddenStatus: false,
  analyticsEnabled: true,
  trackingEnabled: false,
  encryptedMode: false,
  cloudSync: false,
  deviceAuthorized: true,

  emailNotifications: true,
  pushNotifications: false,
  securityAlerts: true,
  uploadAlerts: true,
  workspaceAlerts: true,

  profile: {
    name: "",
    email: "",
    avatar: "",
    plan: "free",
  },

  passwordProtected: false,
  securityLock: false,
  protectedSections: [],
};

export function normalizeSettingsShape(raw) {
  const parsed = raw && typeof raw === "object" ? raw : {};

  // Legacy shape: language stored at root
  const rootLanguage = parsed.language ?? defaultSettings.language;

  // Some versions store animation flags at root
  const startupAnimation =
    parsed.startupAnimation ?? defaultSettings.startupAnimation;

  // Create always-safe nested objects
  const general = {
    language: rootLanguage,
    timezone: parsed.timezone ?? defaultSettings.timezone,
    dateFormat: parsed.dateFormat ?? defaultSettings.dateFormat,
    animations: parsed.animations ?? defaultSettings.animations,
    startupAnimation,
    reduceMotion: parsed.reduceMotion ?? defaultSettings.reduceMotion,
    hoverIntensity: parsed.hoverIntensity ?? defaultSettings.hoverIntensity,
    transitionSpeed:
      parsed.transitionSpeed ?? defaultSettings.transitionSpeed,
    animationSpeed: parsed.animationSpeed ?? defaultSettings.animationSpeed,
    uiDensity: parsed.uiDensity ?? defaultSettings.uiDensity,
    // keep any existing general keys too
    ...(parsed.general || {}),
  };

  const appearance = {
    primaryNeonColor:
      parsed.primaryNeonColor ?? defaultSettings.primaryNeonColor,
    secondaryNeonColor:
      parsed.secondaryNeonColor ?? defaultSettings.secondaryNeonColor,
    accentGlow: parsed.accentGlow ?? defaultSettings.accentGlow,
    cardBackground: parsed.cardBackground ?? defaultSettings.cardBackground,
    sidebarColor: parsed.sidebarColor ?? defaultSettings.sidebarColor,
    workspaceBackground:
      parsed.workspaceBackground ?? defaultSettings.workspaceBackground,
    blurIntensity: parsed.blurIntensity ?? defaultSettings.blurIntensity,
    glassTransparency:
      parsed.glassTransparency ?? defaultSettings.glassTransparency,
    borderGlow: parsed.borderGlow ?? defaultSettings.borderGlow,
    shadowIntensity:
      parsed.shadowIntensity ?? defaultSettings.shadowIntensity,
    roundedCorners: parsed.roundedCorners ?? defaultSettings.roundedCorners,
    fontFamily: parsed.fontFamily ?? defaultSettings.fontFamily,
    fontSize: parsed.fontSize ?? defaultSettings.fontSize,
    ...(parsed.appearance || {}),
  };

  // Map legacy workspace fields into nested workspace
  const workspace = {
    defaultView: parsed.defaultView ?? defaultSettings.defaultView,
    fileDensity: parsed.fileDensity ?? defaultSettings.fileDensity,
    tableSpacing: parsed.tableSpacing ?? defaultSettings.tableSpacing,
    defaultSort: parsed.defaultSort ?? defaultSettings.defaultSort,
    iconScale: parsed.iconScale ?? defaultSettings.iconScale,
    autoSave: parsed.autoSave ?? defaultSettings.autoSave,
    previewPane: parsed.previewPane ?? defaultSettings.previewPane,
    compactWorkspace: parsed.compactWorkspace ?? defaultSettings.compactWorkspace,
    workspaceAnimations:
      parsed.workspaceAnimations ?? defaultSettings.workspaceAnimations,
    ...(parsed.workspace || {}),
  };

  const security = {
    passwordProtected:
      parsed.passwordProtected ?? defaultSettings.passwordProtected,
    securityLock: parsed.securityLock ?? defaultSettings.securityLock,
    protectedSections:
      parsed.protectedSections ?? defaultSettings.protectedSections,
    ...(parsed.security || {}),
    // ensure these legacy-ish fields exist if referenced elsewhere
    settingsProtected: (parsed.security || {}).settingsProtected ?? false,
    settingsPasswordHash: (parsed.security || {}).settingsPasswordHash ?? "",
    editingStudioProtected:
      (parsed.security || {}).editingStudioProtected ?? false,
  };

  // Provide editing object for defensive access across app
  const editing = {
    ...(parsed.editing || {}),
    // common flags referenced in UI
    editingStudioProtected: security.editingStudioProtected ?? false,
  };

  return {
    ...defaultSettings,
    ...parsed,
    general,
    appearance,
    workspace,
    security,
    editing,
    profile: {
      ...defaultSettings.profile,
      ...(parsed.profile || {}),
    },
  };
}
