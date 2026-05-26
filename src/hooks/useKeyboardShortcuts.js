import { useEffect, useState } from "react";
import { useSearchStore } from "../stores/useSearchStore";
import { useSettingsStore } from "../stores/useSettingsStore";

export function useKeyboardShortcuts({ onOpenSettings, onOpenWorkspace }) {
  const shortcutsEnabled = useSettingsStore(
    (s) => (s.draft ?? s.settings).general.keyboardShortcuts
  );
  const commandPaletteEnabled = useSettingsStore(
    (s) => (s.draft ?? s.settings).general.commandPalette !== false
  );
  const [commandOpen, setCommandOpen] = useState(false);

  useEffect(() => {
    if (!shortcutsEnabled) return;

    const handler = (e) => {
      if (e.target.matches("input, textarea, select")) {
        if (e.key === "Escape") {
          useSearchStore.getState().setOpen(false);
          setCommandOpen(false);
        }
        return;
      }

      if (e.key === "/") {
        e.preventDefault();
        useSearchStore.getState().setOpen(true);
        document.getElementById("global-search-input")?.focus();
      }

      if (commandPaletteEnabled && (e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCommandOpen(true);
      }

      if ((e.ctrlKey || e.metaKey) && e.key === ",") {
        e.preventDefault();
        onOpenSettings?.();
      }

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "w") {
        e.preventDefault();
        onOpenWorkspace?.();
      }

      if ((e.ctrlKey || e.metaKey) && e.key === "s") {
        e.preventDefault();
        const store = useSettingsStore.getState();
        if (store.draft) store.saveDraft();
      }
    };

    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [shortcutsEnabled, commandPaletteEnabled, onOpenSettings, onOpenWorkspace]);

  return { commandOpen, setCommandOpen, commandPaletteEnabled: shortcutsEnabled && commandPaletteEnabled };
}
