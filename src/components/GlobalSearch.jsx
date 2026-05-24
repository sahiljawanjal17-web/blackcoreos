import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useRef } from "react";
import { HiOutlineMagnifyingGlass } from "react-icons/hi2";
import { useI18n } from "../i18n/useI18n";
import { useSearchStore } from "../stores/useSearchStore";
import { useWorkspaceStore } from "../stores/useWorkspaceStore";

export default function GlobalSearch({ onNavigate }) {
  const { t } = useI18n();
  const inputRef = useRef(null);
  const workspaces = useWorkspaceStore((s) => s.workspaces);
  const {
    query,
    results,
    recent,
    open,
    selectedIndex,
    setQuery,
    setOpen,
    addRecent,
    clearRecent,
    moveSelection,
  } = useSearchStore();

  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  const select = (item) => {
    addRecent(item);
    setOpen(false);
    setQuery("", workspaces);
    onNavigate?.(item);
  };

  const onKeyDown = (e) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      moveSelection(1);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      moveSelection(-1);
    } else if (e.key === "Enter" && results[selectedIndex]) {
      e.preventDefault();
      select(results[selectedIndex]);
    } else if (e.key === "Escape") {
      setOpen(false);
    }
  };

  return (
    <div className="relative hidden flex-1 md:block md:max-w-md">
      <HiOutlineMagnifyingGlass className="pointer-events-none absolute left-3 top-1/2 z-10 -translate-y-1/2 text-[#5a8aaa]" />
      <input
        id="global-search-input"
        ref={inputRef}
        type="search"
        value={query}
        placeholder={t("searchPlaceholder")}
        onChange={(e) => setQuery(e.target.value, workspaces)}
        onFocus={() => setOpen(true)}
        onKeyDown={onKeyDown}
        className="w-full rounded-xl border border-[rgba(0,170,255,0.2)] bg-[rgba(5,10,25,0.8)] py-2 pl-10 pr-12 text-sm text-[#e8f4ff] outline-none focus:border-[#00bfff] focus:shadow-[0_0_16px_rgba(0,191,255,0.2)]"
      />
      <kbd className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 rounded border border-[rgba(0,170,255,0.2)] px-1.5 text-[10px] text-[#5a8aaa]">
        /
      </kbd>

      <AnimatePresence>
        {open && (query || recent.length > 0) && (
          <motion.div
            initial={{ opacity: 0, y: -4, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.98 }}
            className="absolute top-full z-50 mt-2 w-full overflow-hidden rounded-xl border border-[rgba(0,170,255,0.3)] bg-[rgba(8,12,28,0.98)] shadow-[0_0_28px_rgba(0,191,255,0.2)] backdrop-blur-xl"
          >
            {results.length > 0 ? (
              <ul className="max-h-72 overflow-y-auto py-1">
                {results.map((item, i) => (
                  <li key={item.id}>
                    <button
                      type="button"
                      className={`flex w-full flex-col px-4 py-2.5 text-left transition-colors ${
                        i === selectedIndex
                          ? "bg-[rgba(0,191,255,0.15)]"
                          : "hover:bg-[rgba(0,191,255,0.08)]"
                      }`}
                      onMouseEnter={() => useSearchStore.setState({ selectedIndex: i })}
                      onClick={() => select(item)}
                    >
                      <span className="text-sm font-medium text-[#e8f4ff]">{item.label}</span>
                      <span className="text-xs text-[#6d8fa8]">{item.sub}</span>
                    </button>
                  </li>
                ))}
              </ul>
            ) : query ? (
              <p className="px-4 py-3 text-sm text-[#6d8fa8]">No results</p>
            ) : null}

            {recent.length > 0 && !query && (
              <div className="border-t border-[rgba(0,170,255,0.1)] p-2">
                <div className="flex items-center justify-between px-2 py-1">
                  <span className="text-[10px] uppercase tracking-wider text-[#5a8aaa]">
                    Recent
                  </span>
                  <button
                    type="button"
                    onClick={clearRecent}
                    className="text-[10px] text-[#7de3ff] hover:underline"
                  >
                    Clear
                  </button>
                </div>
                {recent.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    className="block w-full px-3 py-2 text-left text-sm text-[#c8ecff] hover:bg-[rgba(0,191,255,0.08)]"
                    onClick={() => select(item)}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {open && (
        <div
          className="fixed inset-0 z-40"
          aria-hidden
          onClick={() => setOpen(false)}
        />
      )}
    </div>
  );
}
