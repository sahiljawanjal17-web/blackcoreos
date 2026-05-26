import {
  HiOutlineArrowDownTray,
  HiOutlineBellAlert,
  HiOutlineCloudArrowUp,
  HiOutlineCog6Tooth,
  HiOutlineComputerDesktop,
  HiOutlineExclamationTriangle,
  HiOutlineEye,
  HiOutlinePaintBrush,
  HiOutlineServerStack,
  HiOutlineShieldCheck,
  HiOutlineSquares2X2,
  HiOutlineUser,
} from "react-icons/hi2";

export const settingsSections = [
  {
    id: "general",
    label: "General",
    description: "Language, motion, accessibility, and system behavior",
    color: "#00d2ff",
    Icon: HiOutlineCog6Tooth,
  },
  {
    id: "appearance",
    label: "Appearance",
    description: "Neon theme, glass effects, typography, and live preview",
    color: "#ff3eb5",
    Icon: HiOutlinePaintBrush,
  },
  {
    id: "security",
    label: "Security",
    description: "Password, 2FA, biometrics, sessions, and protection",
    color: "#39ff14",
    Icon: HiOutlineShieldCheck,
  },
  {
    id: "privacy",
    label: "Privacy",
    description: "Visibility, tracking, encryption, and sync controls",
    color: "#6b7fff",
    Icon: HiOutlineEye,
  },
  {
    id: "notifications",
    label: "Notifications",
    description: "Email, push, security, and workspace alerts",
    color: "#fbbf24",
    Icon: HiOutlineBellAlert,
  },
  {
    id: "workspace",
    label: "Workspace",
    description: "File manager layout, sorting, and workspace UX",
    color: "#8b5cf6",
    Icon: HiOutlineSquares2X2,
  },
  {
    id: "storage",
    label: "Storage & Data",
    description: "Usage, cleanup, cache, and compression",
    color: "#22d3ee",
    Icon: HiOutlineServerStack,
  },
  {
    id: "backup",
    label: "Backup & Recovery",
    description: "Auto backup, restore points, and cloud recovery",
    color: "#f97316",
    Icon: HiOutlineCloudArrowUp,
  },
  {
    id: "import-export",
    label: "Import / Export",
    description: "Themes, settings, layouts, and workspace data",
    color: "#e879f9",
    Icon: HiOutlineArrowDownTray,
  },
  {
    id: "account",
    label: "Account",
    description: "Profile, plan, and account status",
    color: "#34d399",
    Icon: HiOutlineUser,
  },
  {
    id: "system",
    label: "System Information",
    description: "Version, engine, memory, and environment",
    color: "#60a5fa",
    Icon: HiOutlineComputerDesktop,
  },
  {
    id: "danger",
    label: "Danger Zone",
    description: "Destructive actions — proceed with caution",
    color: "#ff3b5c",
    Icon: HiOutlineExclamationTriangle,
  },
];

export const PROTECTED_SECTIONS = ["security", "danger"];

export const settingsSearchIndex = [
  { section: "general", label: "General", keywords: ["language", "timezone", "date", "animation", "compact", "performance", "motion", "keyboard", "accessibility", "density", "scroll", "hover", "cursor", "startup", "cinematic", "command", "palette", "contrast"] },
  { section: "appearance", label: "Appearance", keywords: ["theme", "color", "neon", "glow", "blur", "glass", "font", "typography", "border", "shadow", "gradient", "preview", "sidebar", "background", "rounded", "preset", "cyber", "stealth", "cinematic"] },
  { section: "security", label: "Security", keywords: ["password", "2fa", "biometric", "fingerprint", "face", "session", "login", "encryption", "lock", "recovery", "backup codes", "device", "suspicious"] },
  { section: "privacy", label: "Privacy", keywords: ["visibility", "tracking", "analytics", "private", "hidden", "sync", "activity", "encrypted"] },
  { section: "notifications", label: "Notifications", keywords: ["email", "push", "alert", "backup", "upload", "weekly", "security", "workspace"] },
  { section: "workspace", label: "Workspace", keywords: ["grid", "list", "split", "detail", "files", "hidden", "preview", "sort", "auto-save", "density", "spacing", "icons", "memory", "compact-grid"] },
  { section: "storage", label: "Storage & Data", keywords: ["cleanup", "version", "compression", "storage", "cache", "trash", "upload", "limit"] },
  { section: "backup", label: "Backup & Recovery", keywords: ["backup", "restore", "recovery", "frequency", "cloud", "export"] },
  { section: "import-export", label: "Import / Export", keywords: ["import", "export", "settings", "workspace", "theme", "layout"] },
  { section: "account", label: "Account", keywords: ["account", "username", "email", "profile", "plan", "subscription"] },
  { section: "system", label: "System Information", keywords: ["version", "build", "browser", "platform", "gpu", "memory", "update"] },
  { section: "danger", label: "Danger Zone", keywords: ["delete", "reset", "danger", "wipe", "cache", "account"] },
];

export function fuzzySearchSettings(query) {
  const q = query.trim().toLowerCase();
  if (!q) return [];

  const scored = settingsSearchIndex.map((item) => {
    let score = 0;
    if (item.section.includes(q)) score += 10;
    if (item.label.toLowerCase().includes(q)) score += 8;
    for (const kw of item.keywords) {
      if (kw === q) score += 12;
      else if (kw.startsWith(q)) score += 6;
      else if (kw.includes(q)) score += 4;
      else if (q.includes(kw)) score += 2;
    }
    return { ...item, score };
  });

  return scored.filter((x) => x.score > 0).sort((a, b) => b.score - a.score);
}
