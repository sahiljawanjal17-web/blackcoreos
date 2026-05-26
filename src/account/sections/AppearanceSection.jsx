import { motion } from "framer-motion";
import { useState } from "react";
import { useAccountStore } from "../../stores/useAccountStore";
import { useNotificationStore } from "../../stores/useNotificationStore";
import AccountActionBar from "../components/AccountActionBar";
import { applyAccountTheme } from "../useAccountTheme";

const themeOptions = [
  { value: "dark", label: "Dark (Default)" },
  { value: "light", label: "Light" },
  { value: "system", label: "System" },
];

const accentColors = ["#00bfff", "#39ff14", "#ff6b6b", "#aa3bff", "#ffd700"];

export default function AppearanceSection() {
  const theme = useAccountStore((s) => s.theme);
  const themeDraft = useAccountStore((s) => s.themeDraft);
  const updateThemeDraft = useAccountStore((s) => s.updateThemeDraft);
  const saveTheme = useAccountStore((s) => s.saveTheme);
  const pushToast = useNotificationStore((s) => s.push);
  const [saving, setSaving] = useState(false);

  const draft = themeDraft ?? theme;
  const dirty = JSON.stringify(draft) !== JSON.stringify(theme);

  const handleChange = (patch) => {
    updateThemeDraft(patch);
    applyAccountTheme({ ...draft, ...patch });
  };

  const handleSave = async () => {
    setSaving(true);
    await new Promise((r) => setTimeout(r, 300));
    saveTheme(draft);
    setSaving(false);
    pushToast({ type: "success", title: "Appearance", message: "Theme saved" });
  };

  const handleReset = () => {
    useAccountStore.setState({ themeDraft: null });
    applyAccountTheme(theme);
  };

  return (
    <div className="space-y-6">
      <div className="glass-panel rounded-2xl border border-[rgba(0,191,255,0.35)] bg-[rgba(5,8,22,0.6)] p-6 shadow-[0_0_40px_rgba(0,191,255,0.15)]">
        <h2 className="mb-4 text-lg font-bold text-[#00bfff]">Appearance</h2>
        <div className="space-y-4">
          <div className="space-y-2">
            <label className="text-sm text-[#6d8fa8]">Theme</label>
            <select
              value={draft.mode}
              onChange={(e) => handleChange({ mode: e.target.value })}
              className="w-full rounded-lg border border-[rgba(0,191,255,0.25)] bg-[rgba(5,8,22,0.5)] px-4 py-3 text-sm text-white transition-all focus:border-[rgba(0,191,255,0.5)] focus:shadow-[0_0_20px_rgba(0,191,255,0.2)] focus:outline-none"
            >
              {themeOptions.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-2">
            <label className="text-sm text-[#6d8fa8]">Accent Color</label>
            <div className="flex gap-3">
              {accentColors.map((color) => (
                <motion.button
                  key={color}
                  type="button"
                  onClick={() => handleChange({ accentColor: color })}
                  className={`h-8 w-8 rounded-full border-2 transition-all hover:scale-110 ${
                    draft.accentColor === color
                      ? "border-white scale-110"
                      : "border-transparent"
                  }`}
                  style={{ backgroundColor: color }}
                  whileHover={{ boxShadow: `0 0 20px ${color}` }}
                  whileTap={{ scale: 0.9 }}
                />
              ))}
            </div>
          </div>
        </div>
        <AccountActionBar
          dirty={dirty}
          saving={saving}
          onSave={handleSave}
          onReset={handleReset}
        />
      </div>
    </div>
  );
}
