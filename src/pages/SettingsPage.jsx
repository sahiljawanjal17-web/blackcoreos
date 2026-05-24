import { AnimatePresence, motion } from "framer-motion";
import { useCallback, useEffect, useState } from "react";
import {
  fuzzySearchSettings,
  PROTECTED_SECTIONS,
  settingsSections,
} from "../data/settingsIndex";
import SettingsActionBar from "../settings/SettingsActionBar";
import SettingsNavSidebar from "../settings/SettingsNavSidebar";
import SettingsProtectionGate from "../settings/SettingsProtectionGate";
import SettingsSectionContent from "../settings/SettingsSectionContent";
import { useAppStore } from "../stores/useAppStore";
import { useSecuritySessionStore } from "../stores/useSecuritySessionStore";
import { useSettingsStore } from "../stores/useSettingsStore";
import { useNotificationStore } from "../stores/useNotificationStore";
import {
  parseSettingsHash,
  setSettingsHash,
} from "../utils/settingsRoute";

export default function SettingsPage({ onBack }) {
  const settingsSection = useAppStore((s) => s.settingsSection);
  const setSettingsSection = useAppStore((s) => s.setSettingsSection);
  const setSettingsDirty = useAppStore((s) => s.setSettingsDirty);

  const {
    settings,
    draft,
    loadDraft,
    cancelSectionDraft,
    saveDraft,
    resetSection,
    restoreDefaults,
    isSectionDirty,
    isDirty,
    undoAppearance,
    redoAppearance,
  } = useSettingsStore();

  const [search, setSearch] = useState("");
  const [saving, setSaving] = useState(false);
  const isUnlocked = useSecuritySessionStore((s) => s.isUnlocked(settingsSection));
  const pushToast = useNotificationStore((s) => s.push);
  const active = settingsSections.find((x) => x.id === settingsSection);
  const data = draft ?? settings;
  const sectionDirty = isSectionDirty(settingsSection);
  const anyDirty = isDirty();

  const navigateSection = useCallback(
    (id) => {
      setSettingsSection(id);
      setSettingsHash(id);
      requestAnimationFrame(() => {
        document
          .querySelector(`[data-section="${id}"]`)
          ?.scrollIntoView({ block: "nearest", behavior: "smooth" });
      });
    },
    [setSettingsSection]
  );

  useEffect(() => {
    loadDraft();
    const fromHash = parseSettingsHash();
    if (fromHash) setSettingsSection(fromHash);
    else setSettingsHash(settingsSection);

    const onHash = () => {
      const id = parseSettingsHash();
      if (id) setSettingsSection(id);
    };
    window.addEventListener("hashchange", onHash);
    return () => {
      window.removeEventListener("hashchange", onHash);
      useSettingsStore.getState().cancelDraft();
    };
  }, [loadDraft, setSettingsSection, settingsSection]);

  useEffect(() => {
    setSettingsDirty(anyDirty);
  }, [anyDirty, setSettingsDirty]);

  const update = (section, key, value) => {
    useSettingsStore.getState().updateDraft(section, key, value);
    if (section === "appearance") {
      useSettingsStore.getState().pushAppearanceUndo();
    }
  };

  const handleSave = async () => {
    setSaving(true);
    await new Promise((r) => setTimeout(r, 400));
    saveDraft();
    setSaving(false);
    pushToast({ type: "success", title: "Settings", message: "Changes saved" });
  };

  const handleCancel = () => {
    cancelSectionDraft(settingsSection);
  };

  const handleReset = () => {
    resetSection(settingsSection);
  };

  const needsProtection =
    PROTECTED_SECTIONS.includes(settingsSection) &&
    settings?.security?.settingsProtected &&
    !!settings?.security?.settingsPasswordHash;

  const handleSearchSelect = (id) => {
    navigateSection(id);
    setSearch("");
  };

  useEffect(() => {
    if (!search.trim() || search.length < 3) return;
    const t = setTimeout(() => {
      const top = fuzzySearchSettings(search)[0];
      if (top) navigateSection(top.section);
    }, 500);
    return () => clearTimeout(t);
  }, [search, navigateSection]);

  return (
    <motion.div
      initial={{ opacity: 0, filter: "blur(8px)" }}
      animate={{ opacity: 1, filter: "blur(0px)" }}
      exit={{ opacity: 0, filter: "blur(8px)" }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      className="pb-16"
    >
      {/* Settings page header — matches reference */}
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-white md:text-4xl">
            Settings
          </h1>
          <p className="mt-1 max-w-xl text-sm text-[#8ba4b8]">
            Configure your DevCloud experience, security, appearance, and workspace
            preferences.
          </p>
        </div>
        <motion.button
          type="button"
          onClick={() => {
            if (window.confirm("Reset ALL settings to defaults?")) restoreDefaults();
          }}
          className="rounded-xl border border-[rgba(255,59,92,0.45)] px-4 py-2 text-sm font-medium text-[#ff3b5c] shadow-[0_0_16px_rgba(255,59,92,0.15)] hover:bg-[rgba(255,59,92,0.1)]"
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
        >
          Reset All
        </motion.button>
      </div>

      {/* OS layout: secondary nav + single active panel */}
      <div className="flex flex-col gap-4 lg:flex-row lg:gap-6">
        <SettingsNavSidebar
          activeId={settingsSection}
          search={search}
          onSearchChange={setSearch}
          onSelectSection={handleSearchSelect}
          highlightQuery={search.trim()}
        />

        <div className="min-w-0 flex-1">
          <AnimatePresence mode="wait">
            <motion.article
              key={settingsSection}
              className="glass-panel overflow-hidden rounded-2xl border border-[rgba(0,170,255,0.15)]"
              initial={{ opacity: 0, x: 28, filter: "blur(6px)" }}
              animate={{ opacity: 1, x: 0, filter: "blur(0px)" }}
              exit={{ opacity: 0, x: -20, filter: "blur(6px)" }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            >
              {/* Section header with neon accent */}
              <div
                className="border-b border-[rgba(0,170,255,0.12)] px-5 py-5 md:px-6"
                style={{
                  background: `linear-gradient(135deg, ${active?.color}08 0%, transparent 60%)`,
                }}
              >
                <div className="flex items-start gap-4">
                  {active?.Icon && (
                    <span
                      className="flex h-12 w-12 items-center justify-center rounded-xl border"
                      style={{
                        borderColor: `${active.color}55`,
                        backgroundColor: `${active.color}12`,
                        boxShadow: `0 0 24px ${active.color}33`,
                      }}
                    >
                      <active.Icon className="text-2xl" style={{ color: active.color }} />
                    </span>
                  )}
                  <div className="flex-1">
                    <h2 className="text-xl font-semibold text-[#e8f4ff] md:text-2xl">
                      {active?.label}
                    </h2>
                    <p className="mt-1 text-sm text-[#6d8fa8]">{active?.description}</p>
                  </div>
                  {settingsSection === "appearance" && (
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={undoAppearance}
                        className="rounded-lg border border-[rgba(0,170,255,0.3)] px-3 py-1.5 text-xs text-[#7de3ff]"
                      >
                        Undo
                      </button>
                      <button
                        type="button"
                        onClick={redoAppearance}
                        className="rounded-lg border border-[rgba(0,170,255,0.3)] px-3 py-1.5 text-xs text-[#7de3ff]"
                      >
                        Redo
                      </button>
                    </div>
                  )}
                </div>
              </div>

              <div className="px-5 py-5 md:px-6 md:py-6">
                {needsProtection && !isUnlocked ? (
                  <SettingsProtectionGate
                    sectionId={settingsSection}
                    sectionLabel={active?.label}
                    onUnlocked={() => {}}
                  />
                ) : (
                  <SettingsSectionContent
                    sectionId={settingsSection}
                    draft={data}
                    update={update}
                  />
                )}

                <SettingsActionBar
                  onSave={handleSave}
                  onCancel={handleCancel}
                  onReset={handleReset}
                  saving={saving}
                  dirty={sectionDirty}
                />
              </div>
            </motion.article>
          </AnimatePresence>
        </div>
      </div>

      <button
        type="button"
        onClick={onBack}
        className="mt-6 flex items-center gap-2 text-sm text-[#7de3ff] hover:underline"
      >
        ← Back to dashboard
      </button>
    </motion.div>
  );
}
