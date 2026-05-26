import { VISUAL_PRESETS, isAppearanceReadable } from "../../engines/appearancePresets";
import {
  ColorPicker,
  RangeSlider,
  SettingGroup,
  SettingRow,
  SettingSelect,
} from "../SettingsPrimitives";
import LiveAppearancePreview from "./LiveAppearancePreview";

export default function AppearanceSettingsPanel({ s, update }) {
  const a = s.appearance;
  const readable = isAppearanceReadable(a);

  return (
    <>
      {!readable && (
        <p className="mb-4 rounded-lg border border-[rgba(255,59,92,0.35)] bg-[rgba(255,59,92,0.08)] px-3 py-2 text-xs text-[#ff3b5c]">
          Contrast guard: adjust secondary neon or card background for readability.
        </p>
      )}

      <SettingGroup title="Visual Presets" description="Curated OS themes — applies instantly">
        <SettingRow label="Preset">
          <select
            value={a.visualPreset ?? "developer-dark"}
            onChange={(e) => update("appearance", "visualPreset", e.target.value)}
            className="min-w-[180px] rounded-xl border border-[rgba(0,170,255,0.25)] bg-[rgba(5,10,25,0.9)] px-3 py-2 text-sm text-[#e8f4ff] outline-none focus:border-[#00bfff]"
          >
            <option value="custom">Custom</option>
            {Object.entries(VISUAL_PRESETS).map(([id, preset]) => (
              <option key={id} value={id}>
                {preset.label}
              </option>
            ))}
          </select>
        </SettingRow>
      </SettingGroup>

      <SettingGroup title="Neon Palette" description="Live global color render">
        <SettingRow label="Primary Neon"><ColorPicker value={a.primaryNeon} onChange={(v) => update("appearance", "primaryNeon", v)} /></SettingRow>
        <SettingRow label="Secondary Neon"><ColorPicker value={a.secondaryNeon} onChange={(v) => update("appearance", "secondaryNeon", v)} /></SettingRow>
        <SettingRow label="Accent Glow"><ColorPicker value={a.accentGlow} onChange={(v) => update("appearance", "accentGlow", v)} /></SettingRow>
        <SettingRow label="Card Background"><ColorPicker value={a.cardBackground} onChange={(v) => update("appearance", "cardBackground", v)} /></SettingRow>
        <SettingRow label="Sidebar Color"><ColorPicker value={a.sidebarColor} onChange={(v) => update("appearance", "sidebarColor", v)} /></SettingRow>
        <SettingRow label="Workspace Background"><ColorPicker value={a.workspaceBackground} onChange={(v) => update("appearance", "workspaceBackground", v)} /></SettingRow>
      </SettingGroup>

      <SettingGroup title="Glass Engine" description="Depth, blur & cinematic layering">
        <SettingRow label="Blur Intensity"><RangeSlider value={a.blurIntensity} onChange={(v) => update("appearance", "blurIntensity", v)} min={4} max={24} /></SettingRow>
        <SettingRow label="Glass Transparency"><RangeSlider value={a.glassTransparency} onChange={(v) => update("appearance", "glassTransparency", v)} min={0.5} max={1} step={0.02} /></SettingRow>
        <SettingRow label="Border Glow"><RangeSlider value={a.borderGlow} onChange={(v) => update("appearance", "borderGlow", v)} min={0} max={1} step={0.05} /></SettingRow>
        <SettingRow label="Shadow Intensity"><RangeSlider value={a.shadowIntensity} onChange={(v) => update("appearance", "shadowIntensity", v)} min={0} max={100} /></SettingRow>
      </SettingGroup>

      <SettingGroup title="Motion Render" description="Connected to General motion engine">
        <SettingRow label="Animation Speed"><RangeSlider value={a.animationSpeed} onChange={(v) => update("appearance", "animationSpeed", v)} min={0.5} max={2} step={0.1} /></SettingRow>
        <SettingRow label="Transition Speed"><RangeSlider value={a.transitionSpeed} onChange={(v) => update("appearance", "transitionSpeed", v)} min={0.5} max={2} step={0.1} /></SettingRow>
        <SettingRow label="Hover Intensity"><RangeSlider value={a.hoverIntensity} onChange={(v) => update("appearance", "hoverIntensity", v)} min={0} max={100} /></SettingRow>
      </SettingGroup>

      <SettingGroup title="Typography & Shape">
        <SettingRow label="Font Family">
          <SettingSelect
            value={a.fontFamily}
            onChange={(v) => update("appearance", "fontFamily", v)}
            options={["Segoe UI, system-ui, sans-serif", "Inter, sans-serif", "Roboto, sans-serif", "JetBrains Mono, monospace"]}
          />
        </SettingRow>
        <SettingRow label="Font Size"><RangeSlider value={a.fontSize} onChange={(v) => update("appearance", "fontSize", v)} min={12} max={20} /></SettingRow>
        <SettingRow label="Rounded Corners"><RangeSlider value={a.borderRadius} onChange={(v) => update("appearance", "borderRadius", v)} min={8} max={28} /></SettingRow>
      </SettingGroup>

      <LiveAppearancePreview appearance={a} general={s.general} />
    </>
  );
}
