import { AnimatePresence, motion } from "framer-motion";
import { useMemo } from "react";
import { HiOutlineMagnifyingGlass } from "react-icons/hi2";
import { fuzzySearchSettings, settingsSections } from "../data/settingsIndex";

export default function SettingsNavSidebar({
  activeId,
  search,
  onSearchChange,
  onSelectSection,
  highlightQuery,
}) {
  const results = useMemo(() => fuzzySearchSettings(search), [search]);
  const showResults = search.trim().length > 0;

  const navItems = showResults
    ? results.map((r) => settingsSections.find((s) => s.id === r.section)).filter(Boolean)
    : settingsSections;

  return (
    <aside className="glass-panel flex w-full shrink-0 flex-col rounded-2xl border border-[rgba(0,170,255,0.18)] lg:w-[260px] lg:min-h-[calc(100vh-220px)]">
      <div className="border-b border-[rgba(0,170,255,0.12)] p-3">
        <div className="relative">
          <HiOutlineMagnifyingGlass className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#5a8aaa]" />
          <input
            type="search"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search settings..."
            aria-label="Search settings"
            className="w-full rounded-xl border border-[rgba(0,170,255,0.28)] bg-[rgba(5,10,25,0.92)] py-2.5 pl-10 pr-3 text-sm text-[#e8f4ff] outline-none transition-shadow placeholder:text-[#5a7a90] focus:border-[#00bfff] focus:shadow-[0_0_18px_rgba(0,191,255,0.22)]"
          />
        </div>
        <AnimatePresence>
          {showResults && (
            <motion.p
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="mt-2 text-[10px] uppercase tracking-wider text-[#7de3ff]"
            >
              {results.length} result{results.length !== 1 ? "s" : ""}
            </motion.p>
          )}
        </AnimatePresence>
      </div>

      <nav className="flex-1 overflow-y-auto p-2" aria-label="Settings sections">
        <AnimatePresence mode="popLayout">
          {navItems.map((sec) => {
            const Icon = sec.Icon;
            const isActive = activeId === sec.id;
            return (
              <motion.button
                key={sec.id}
                layout
                type="button"
                data-section={sec.id}
                onClick={() => onSelectSection(sec.id)}
                className={`relative mb-1 flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-medium transition-colors ${
                  isActive ? "text-[#e8f4ff]" : "text-[#8ba4b8] hover:text-[#c8ecff]"
                }`}
                whileHover={{ x: 4 }}
                whileTap={{ scale: 0.98 }}
              >
                {isActive && (
                  <motion.span
                    layoutId="settings-secondary-active"
                    className="absolute inset-0 rounded-xl border bg-[rgba(0,191,255,0.1)] backdrop-blur-sm"
                    style={{
                      borderColor: `${sec.color}66`,
                      boxShadow: `0 0 20px ${sec.color}33, inset 0 0 20px ${sec.color}11`,
                    }}
                    transition={{ type: "spring", stiffness: 400, damping: 30 }}
                  />
                )}
                {isActive && (
                  <span
                    className="absolute left-0 top-1/2 h-7 w-1 -translate-y-1/2 rounded-r-full"
                    style={{ backgroundColor: sec.color, boxShadow: `0 0 12px ${sec.color}` }}
                  />
                )}
                <span
                  className="relative z-10 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border"
                  style={{
                    borderColor: `${sec.color}44`,
                    backgroundColor: `${sec.color}14`,
                    boxShadow: isActive ? `0 0 14px ${sec.color}44` : "none",
                  }}
                >
                  <Icon className="text-lg" style={{ color: sec.color }} />
                </span>
                <span className="relative z-10 leading-tight">
                  {highlightQuery
                    ? highlightLabel(sec.label, highlightQuery)
                    : sec.label}
                </span>
              </motion.button>
            );
          })}
        </AnimatePresence>
      </nav>
    </aside>
  );
}

function highlightLabel(label, query) {
  if (!query) return label;
  const i = label.toLowerCase().indexOf(query.toLowerCase());
  if (i < 0) return label;
  return (
    <>
      {label.slice(0, i)}
      <mark className="rounded bg-[rgba(0,191,255,0.25)] text-[#e8f4ff]">
        {label.slice(i, i + query.length)}
      </mark>
      {label.slice(i + query.length)}
    </>
  );
}
