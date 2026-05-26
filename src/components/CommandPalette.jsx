import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useMemo, useState } from "react";
import { useAppStore } from "../stores/useAppStore";
import { useSettingsStore } from "../stores/useSettingsStore";

const BASE_COMMANDS = [
  { id: "settings", label: "Open Settings", shortcut: "Ctrl+," },
  { id: "workspace", label: "Go to Workspace", shortcut: "Ctrl+W" },
  { id: "front", label: "Dashboard Home", shortcut: "" },
  { id: "save-settings", label: "Save Settings Draft", shortcut: "Ctrl+S" },
  { id: "toggle-perf", label: "Toggle Performance Mode", shortcut: "" },
];

export default function CommandPalette({ open, onClose }) {
  const [query, setQuery] = useState("");
  const [index, setIndex] = useState(0);
  const setView = useAppStore((s) => s.setView);
  const setActiveNav = useAppStore((s) => s.setActiveNav);
  const updateDraft = useSettingsStore((s) => s.updateDraft);
  const perf = useSettingsStore((s) => (s.draft ?? s.settings).general.performanceMode);

  const commands = useMemo(() => {
    const q = query.toLowerCase();
    return BASE_COMMANDS.filter(
      (c) =>
        !q ||
        c.label.toLowerCase().includes(q) ||
        c.id.includes(q)
    );
  }, [query]);

  const closePalette = () => {
    setQuery("");
    setIndex(0);
    onClose();
  };

  const run = (cmd) => {
    switch (cmd.id) {
      case "settings":
        setView("settings");
        setActiveNav("settings");
        break;
      case "workspace":
        setView("workspace");
        setActiveNav("workspace");
        break;
      case "front":
        setView("front");
        setActiveNav("programming");
        break;
      case "save-settings":
        useSettingsStore.getState().saveDraft();
        break;
      case "toggle-perf":
        updateDraft("general", "performanceMode", !perf);
        break;
      default:
        break;
    }
    closePalette();
  };

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === "Escape") closePalette();
      if (e.key === "ArrowDown") {
        e.preventDefault();
        setIndex((i) => Math.min(commands.length - 1, i + 1));
      }
      if (e.key === "ArrowUp") {
        e.preventDefault();
        setIndex((i) => Math.max(0, i - 1));
      }
      if (e.key === "Enter" && commands[index]) {
        e.preventDefault();
        run(commands[index]);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, commands, index, perf]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[400] flex items-start justify-center bg-[rgba(0,0,0,0.65)] pt-[12vh] backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={closePalette}
        >
          <motion.div
            className="w-full max-w-lg overflow-hidden rounded-2xl border border-[rgba(0,191,255,0.35)] bg-[rgba(5,8,22,0.96)] shadow-[0_0_48px_rgba(0,191,255,0.25)]"
            initial={{ scale: 0.95, y: -12 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.95, y: -12 }}
            onClick={(e) => e.stopPropagation()}
          >
            <input
              autoFocus
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setIndex(0);
              }}
              placeholder="Type a command…"
              className="w-full border-b border-[rgba(0,170,255,0.2)] bg-transparent px-4 py-4 text-sm text-[#e8f4ff] outline-none placeholder:text-[#6d8fa8]"
            />
            <ul className="max-h-64 overflow-y-auto py-2">
              {commands.map((cmd, i) => (
                <li key={cmd.id}>
                  <button
                    type="button"
                    onClick={() => run(cmd)}
                    className={`flex w-full items-center justify-between px-4 py-2.5 text-left text-sm ${
                      i === index
                        ? "bg-[rgba(0,191,255,0.12)] text-[#7de3ff]"
                        : "text-[#8ba4b8] hover:bg-[rgba(0,191,255,0.06)]"
                    }`}
                  >
                    <span>{cmd.label}</span>
                    {cmd.shortcut && (
                      <span className="text-xs text-[#5a8aaa]">{cmd.shortcut}</span>
                    )}
                  </button>
                </li>
              ))}
            </ul>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
