import { useEffect } from "react";
import { applyAllSettings } from "../engines/settingsEffectEngine";
import { useSettingsStore } from "../stores/useSettingsStore";
import { useWorkspaceStore } from "../stores/useWorkspaceStore";

/** Subscribes to persisted settings + workspace storage sync */
export function useSettingsEffects() {
  const settings = useSettingsStore((s) => s.settings);
  const recalcStorage = useSettingsStore((s) => s.recalcStorage);
  const workspaces = useWorkspaceStore((s) => s.workspaces);

  useEffect(() => {
    applyAllSettings(settings);
  }, [settings]);

  useEffect(() => {
    recalcStorage(workspaces);
  }, [workspaces, recalcStorage]);
}
