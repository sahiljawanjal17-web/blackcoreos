import { useEffect } from "react";
import { useSearchStore } from "../stores/useSearchStore";
import { useSettingsStore } from "../stores/useSettingsStore";

export function useKeyboardShortcuts({ onOpenSettings }) {
  const shortcutsEnabled = useSettingsStore(
    (s) => (s.draft ?? s.settings).general.keyboardShortcuts
  );

  useEffect(() => {
    if (!shortcutsEnabled) return;

    const handler = (e) => {
      if (e.target.matches("input, textarea, select")) {
        if (e.key === "Escape") {
          useSearchStore.getState().setOpen(false);
        }
        return;
      }

      if (e.key === "/") {
        e.preventDefault();
        useSearchStore.getState().setOpen(true);
        document.getElementById("global-search-input")?.focus();
      }

      if ((e.ctrlKey || e.metaKey) && e.key === ",") {
        e.preventDefault();
        onOpenSettings?.();
      }

      if ((e.ctrlKey || e.metaKey) && e.key === "s") {
        e.preventDefault();
        const store = useSettingsStore.getState();
        if (store.draft) store.saveDraft();
      }
    };

    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [shortcutsEnabled, onOpenSettings]);
}
