import { motion } from "framer-motion";
import { useState } from "react";
import { HiOutlineArrowLeft, HiOutlineLockClosed } from "react-icons/hi2";
import { ColorPicker, SettingInput, SettingRow } from "../settings/SettingsPrimitives";
import { useEditingStore } from "../stores/useEditingStore";
import { useSettingsStore } from "../stores/useSettingsStore";

export default function EditingStudioPage({ onBack }) {
  const security = useSettingsStore((s) => s.settings.security);
  const {
    unlocked,
    unlock,
    lock,
    branding,
    layout,
    updateBranding,
    updateLayout,
    undo,
    redo,
    exportTheme,
    importTheme,
  } = useEditingStore();
  const [password, setPassword] = useState("");
  const [themeJson, setThemeJson] = useState("");

  if (security.editingStudioProtected && !unlocked) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="mx-auto max-w-md pb-16"
      >
        <button type="button" onClick={onBack} className="mb-6 text-sm text-[#7de3ff]">
          <HiOutlineArrowLeft /> Back
        </button>
        <div className="glass-panel rounded-2xl p-8 text-center">
          <HiOutlineLockClosed className="mx-auto mb-4 text-5xl text-[#aa3bff]" />
          <h1 className="mb-2 text-xl font-bold text-white">Editing Studio Locked</h1>
          <p className="mb-6 text-sm text-[#8ba4b8]">
            Enter admin password or use biometric verification
          </p>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Admin password"
            className="mb-4 w-full rounded-xl border border-[rgba(170,59,255,0.4)] bg-[rgba(5,10,25,0.9)] px-4 py-3 text-sm outline-none"
          />
          <motion.button
            type="button"
            onClick={() => unlock(password)}
            className="w-full rounded-xl bg-gradient-to-r from-[#aa3bff] to-[#00bfff] py-3 font-semibold text-[#050816]"
            whileTap={{ scale: 0.98 }}
          >
            Unlock Studio
          </motion.button>
          <p className="mt-4 text-xs text-[#5a8aaa]">Demo: any password 4+ chars</p>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="pb-16"
    >
      <div className="mb-6 flex flex-wrap items-center gap-4">
        <button type="button" onClick={onBack} className="text-sm text-[#7de3ff]">
          <HiOutlineArrowLeft /> Back
        </button>
        <h1 className="flex-1 text-2xl font-bold bg-gradient-to-r from-[#aa3bff] to-[#00bfff] bg-clip-text text-transparent">
          Editing Studio
        </h1>
        <div className="flex gap-2">
          <button type="button" onClick={undo} className="rounded-xl border border-[rgba(0,170,255,0.3)] px-3 py-1.5 text-xs text-[#7de3ff]">Undo</button>
          <button type="button" onClick={redo} className="rounded-xl border border-[rgba(0,170,255,0.3)] px-3 py-1.5 text-xs text-[#7de3ff]">Redo</button>
          <button type="button" onClick={lock} className="rounded-xl border border-[rgba(255,59,92,0.4)] px-3 py-1.5 text-xs text-[#ff3b5c]">Lock</button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="glass-panel rounded-2xl p-5">
          <h2 className="mb-4 text-lg text-[#aa3bff]">Branding</h2>
          <SettingRow label="App Name">
            <SettingInput
              value={branding.appName}
              onChange={(v) => updateBranding({ appName: v })}
            />
          </SettingRow>
          <SettingRow label="Primary Glow">
            <ColorPicker
              value={branding.primaryGlow}
              onChange={(v) => updateBranding({ primaryGlow: v })}
            />
          </SettingRow>
        </section>

        <section className="glass-panel rounded-2xl p-5">
          <h2 className="mb-4 text-lg text-[#00bfff]">Layout</h2>
          <SettingRow label="Card Spacing">
            <input
              type="range"
              min={8}
              max={32}
              value={layout.cardSpacing}
              onChange={(e) => updateLayout({ cardSpacing: Number(e.target.value) })}
              className="w-32 accent-[#00bfff]"
            />
          </SettingRow>
          <SettingRow label="Sidebar Width">
            <input
              type="range"
              min={200}
              max={280}
              value={layout.sidebarWidth}
              onChange={(e) => updateLayout({ sidebarWidth: Number(e.target.value) })}
              className="w-32 accent-[#00bfff]"
            />
          </SettingRow>
        </section>

        <section className="glass-panel rounded-2xl p-5 lg:col-span-2">
          <h2 className="mb-4 text-lg text-[#7de3ff]">Theme Import / Export</h2>
          <textarea
            value={themeJson || exportTheme()}
            onChange={(e) => setThemeJson(e.target.value)}
            className="mb-3 h-32 w-full rounded-xl border border-[rgba(0,170,255,0.25)] bg-[rgba(5,10,25,0.9)] p-3 text-xs font-mono"
          />
          <button
            type="button"
            onClick={() => importTheme(themeJson || exportTheme())}
            className="rounded-xl border border-[rgba(0,191,255,0.35)] px-4 py-2 text-sm text-[#7de3ff]"
          >
            Import Theme
          </button>
        </section>
      </div>
    </motion.div>
  );
}
