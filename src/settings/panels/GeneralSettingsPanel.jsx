import { useLanguage } from "../../contexts/LanguageProvider";
import {
  RangeSlider,
  SettingGroup,
  SettingRow,
  SettingSelect,
  SettingToggle,
} from "../SettingsPrimitives";

export default function GeneralSettingsPanel({ s, update }) {
  const { t } = useLanguage();
  const g = s.general;
  const conflictNote =
    g.performanceMode && g.cinematicMotion
      ? "Performance mode overrides cinematic motion."
      : null;

  return (
    <>
      {conflictNote && (
        <p className="mb-4 rounded-lg border border-[rgba(251,191,36,0.35)] bg-[rgba(251,191,36,0.08)] px-3 py-2 text-xs text-[#fbbf24]">
          {conflictNote}
        </p>
      )}

      <SettingGroup title={t("general") || "System"} description="Locale & regional behavior">
        <SettingRow label={t("language") || "Language"} description="Updates labels across DevCloud">
          <SettingSelect
            value={g.language}
            onChange={(v) => update("general", "language", v)}
            options={["English", "Spanish", "Hindi", "French"]}
          />
        </SettingRow>
        <SettingRow label={t("timezone") || "Time Zone"}>
          <SettingSelect
            value={g.timezone}
            onChange={(v) => update("general", "timezone", v)}
            options={["UTC+00:00", "UTC-05:00", "UTC+01:00", "UTC+05:30"]}
          />
        </SettingRow>
        <SettingRow label={t("dateFormat") || "Date Format"}>
          <SettingSelect
            value={g.dateFormat}
            onChange={(v) => update("general", "dateFormat", v)}
            options={["MM/DD/YYYY", "DD/MM/YYYY", "YYYY-MM-DD"]}
          />
        </SettingRow>
        <SettingRow label={t("uiDensity") || "UI Density"} description="Panel spacing & sidebar width">
          <SettingSelect
            value={g.uiDensity}
            onChange={(v) => update("general", "uiDensity", v)}
            options={["compact", "comfortable", "spacious"]}
          />
        </SettingRow>
        <SettingRow label="Compact Mode" description="Tighter global layout">
          <SettingToggle checked={g.compactMode} onChange={(v) => update("general", "compactMode", v)} />
        </SettingRow>
      </SettingGroup>

      <SettingGroup title="Motion Engine" description="Unified cinematic motion & scroll">
        <SettingRow label={t("animations") || "Animations"} description="Master motion switch">
          <SettingToggle checked={g.animations} onChange={(v) => update("general", "animations", v)} />
        </SettingRow>
        <SettingRow label="Cinematic Motion" description="Premium transitions (off in Performance Mode)">
          <SettingToggle
            checked={g.cinematicMotion}
            disabled={g.performanceMode}
            onChange={(v) => update("general", "cinematicMotion", v)}
          />
        </SettingRow>
        <SettingRow label="Startup Animation" description="Boot cinematic & workspace entry">
          <SettingToggle checked={g.startupAnimation} onChange={(v) => update("general", "startupAnimation", v)} />
        </SettingRow>
        <SettingRow label="Smooth Scrolling">
          <SettingToggle checked={g.smoothScrolling} onChange={(v) => update("general", "smoothScrolling", v)} />
        </SettingRow>
        <SettingRow label="Reduce Motion" description="OS-level motion reduction">
          <SettingToggle checked={g.motionReduction} onChange={(v) => update("general", "motionReduction", v)} />
        </SettingRow>
        <SettingRow label="Hover Intensity" description="Global interactive glow strength">
          <RangeSlider value={g.hoverIntensity} onChange={(v) => update("general", "hoverIntensity", v)} min={0} max={100} />
        </SettingRow>
        <SettingRow label="Cursor Glow Intensity">
          <RangeSlider value={g.cursorGlowIntensity} onChange={(v) => update("general", "cursorGlowIntensity", v)} min={0} max={100} />
        </SettingRow>
      </SettingGroup>

      <SettingGroup title="Performance" description="GPU-friendly rendering profile">
        <SettingRow label="Performance Mode" description="Reduces blur, glow & workspace animations">
          <SettingToggle checked={g.performanceMode} onChange={(v) => update("general", "performanceMode", v)} />
        </SettingRow>
      </SettingGroup>

      <SettingGroup title="Accessibility" description="Readable, stable, keyboard-friendly">
        <SettingRow label="Accessibility Options" description="Focus rings & keyboard nav">
          <SettingToggle checked={g.accessibility} onChange={(v) => update("general", "accessibility", v)} />
        </SettingRow>
        <SettingRow label="Larger Text">
          <SettingToggle checked={g.accessibilityLargeText} onChange={(v) => update("general", "accessibilityLargeText", v)} />
        </SettingRow>
        <SettingRow label="High Contrast">
          <SettingToggle checked={g.accessibilityHighContrast} onChange={(v) => update("general", "accessibilityHighContrast", v)} />
        </SettingRow>
        <SettingRow label="Reduced Flash" description="Lowers neon pulse intensity">
          <SettingToggle checked={g.accessibilityReducedFlash} onChange={(v) => update("general", "accessibilityReducedFlash", v)} />
        </SettingRow>
      </SettingGroup>

      <SettingGroup title="Shortcuts" description="Command palette & navigation">
        <SettingRow label="Keyboard Shortcuts">
          <SettingToggle checked={g.keyboardShortcuts} onChange={(v) => update("general", "keyboardShortcuts", v)} />
        </SettingRow>
        <SettingRow label="Command Palette" description="Ctrl+K / ⌘K">
          <SettingToggle checked={g.commandPalette !== false} onChange={(v) => update("general", "commandPalette", v)} />
        </SettingRow>
      </SettingGroup>
    </>
  );
}
