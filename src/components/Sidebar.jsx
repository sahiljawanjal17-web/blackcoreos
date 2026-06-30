import { AnimatePresence, motion } from "framer-motion";
import {
  HiOutlineBars3,
  HiOutlineCloud,
  HiOutlineCog6Tooth,
  HiOutlineCodeBracket,
  HiOutlineCircleStack,
  HiOutlineFolderOpen,
  HiOutlinePaintBrush,
  HiOutlineServerStack,
  HiOutlineShieldCheck,
  HiOutlineUser,
  HiOutlineXMark,
} from "react-icons/hi2";
import { useLocation, useNavigate } from "react-router-dom";
import { sidebarNav } from "../data/content";

const navIcons = {
  programming: HiOutlineCodeBracket,
  databases: HiOutlineCircleStack,
  storage: HiOutlineServerStack,
  workspace: HiOutlineFolderOpen,
  settings: HiOutlineCog6Tooth,
  "editing-studio": HiOutlinePaintBrush,
  security: HiOutlineShieldCheck,
  account: HiOutlineUser,
};

export default function Sidebar({
  activeNav,
  onNavClick,
  open,
  onClose,
  width = 240,
  floating = false,
}) {
  const compact = !open && floating;
  const navigate = useNavigate();
  const location = useLocation();
  const accountsActive = location.pathname === "/accounts-real";

  return (
    <>
      <AnimatePresence>
        {open && floating && (
          <motion.div
            className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm lg:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />
        )}
      </AnimatePresence>

      {!open && (
        <motion.button
          type="button"
          aria-label="Open menu"
          onClick={() => onNavClick({ id: "__toggle__" })}
          className="fixed left-3 top-3 z-50 flex h-11 w-11 items-center justify-center rounded-xl border border-[rgba(0,191,255,0.35)] bg-[rgba(5,8,22,0.95)] text-[#00bfff] shadow-[0_0_20px_rgba(0,191,255,0.25)]"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          <HiOutlineBars3 className="text-xl" />
        </motion.button>
      )}

      <AnimatePresence>
        {(open || !floating) && (
          <motion.aside
            initial={floating ? { x: -width } : false}
            animate={{ x: 0 }}
            exit={floating ? { x: -width } : undefined}
            transition={{ type: "spring", stiffness: 380, damping: 32 }}
            style={{ width: open ? width : compact ? 0 : width }}
            className={`fixed left-0 top-0 z-50 flex h-full flex-col border-r border-[rgba(0,170,255,0.15)] bg-[rgba(5,8,22,0.97)] backdrop-blur-xl ${
              !open && floating ? "pointer-events-none overflow-hidden opacity-0" : ""
            }`}
          >
            <div className="flex items-center justify-between border-b border-[rgba(0,170,255,0.12)] px-4 py-5">
              <motion.div className="flex items-center gap-2.5">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-[rgba(0,191,255,0.35)] bg-[rgba(0,191,255,0.08)] shadow-[0_0_18px_rgba(0,191,255,0.25)]">
                  <HiOutlineCloud className="text-xl text-[#00bfff]" />
                </span>
                <span className="bg-gradient-to-r from-[#7de3ff] to-[#00bfff] bg-clip-text text-lg font-bold tracking-wide text-transparent">
                  DevCloud
                </span>
              </motion.div>
              {floating && (
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-lg p-1 text-[#7de3ff] hover:bg-[rgba(0,191,255,0.1)]"
                >
                  <HiOutlineXMark />
                </button>
              )}
            </div>

            <nav className="flex flex-1 flex-col gap-1.5 overflow-y-auto px-3 pt-4 pb-10">
              {sidebarNav.map((item) => {
                const Icon = navIcons[item.id];
                const isActive = activeNav === item.id;
                return (
                  <motion.button
                    key={item.id}
                    type="button"
                    onClick={() => onNavClick(item)}
                    className={`group relative flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-medium ${
                      isActive ? "text-[#7de3ff]" : "text-[#8ba4b8] hover:text-[#c8ecff]"
                    }`}
                    whileHover={{ x: 4 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="sidebar-active"
                        className="absolute inset-0 rounded-xl border border-[rgba(0,191,255,0.35)] bg-[rgba(0,191,255,0.1)] shadow-[0_0_20px_rgba(0,191,255,0.2)]"
                      />
                    )}
                    {isActive && (
                      <span className="absolute left-0 top-1/2 h-8 w-1 -translate-y-1/2 rounded-r-full bg-[#00bfff] shadow-[0_0_12px_#00bfff]" />
                    )}
                    <Icon className={`relative z-10 text-lg ${isActive ? "text-[#00bfff]" : "text-[#5a8aaa]"}`} />
                    <span className="relative z-10">{item.label}</span>
                  </motion.button>
                );
              })}

              <motion.button
                key="accounts-real"
                type="button"
                onClick={() => {
                  navigate("/accounts-real");
                  if (floating) onClose?.();
                }}
                className={`group relative flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-medium ${
                  accountsActive ? "text-[#7de3ff]" : "text-[#8ba4b8] hover:text-[#c8ecff]"
                }`}
                whileHover={{ x: 4 }}
                whileTap={{ scale: 0.98 }}
              >
                {accountsActive && (
                  <motion.span
                    layoutId="sidebar-active"
                    className="absolute inset-0 rounded-xl border border-[rgba(0,191,255,0.35)] bg-[rgba(0,191,255,0.1)] shadow-[0_0_20px_rgba(0,191,255,0.2)]"
                  />
                )}
                {accountsActive && (
                  <span className="absolute left-0 top-1/2 h-8 w-1 -translate-y-1/2 rounded-r-full bg-[#00bfff] shadow-[0_0_12px_#00bfff]" />
                )}
                <HiOutlineUser
                  className={`relative z-10 text-lg ${accountsActive ? "text-[#00bfff]" : "text-[#5a8aaa]"}`}
                />
                <span className="relative z-10">Accounts</span>
              </motion.button>
            </nav>

            <div className="border-t border-[rgba(0,170,255,0.12)] p-3">
              <div className="mt-3 rounded-xl border border-[rgba(57,255,20,0.25)] bg-[rgba(57,255,20,0.05)] p-3">
                <p className="flex items-center gap-2 text-xs text-[#39ff14]">
                  <span className="h-2 w-2 animate-pulse rounded-full bg-[#39ff14]" />
                  All Systems Operational
                </p>
                <p className="mt-2 text-[10px] text-[#6d8fa8]">Storage: 24.6 / 100 GB</p>
                <div className="mt-1 h-1 overflow-hidden rounded-full bg-[rgba(0,191,255,0.1)]">
                  <div className="h-full w-[24.6%] bg-[#00bfff]" />
                </div>
              </div>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>
    </>
  );
}
