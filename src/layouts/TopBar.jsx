import { motion } from "framer-motion";
import { HiOutlineBell, HiOutlineSquares2X2 } from "react-icons/hi2";
import GlobalSearch from "../components/GlobalSearch";
import { useAuthStore } from "../stores/useAuthStore";
import { useAppStore } from "../stores/useAppStore";
import { useNotificationStore } from "../stores/useNotificationStore";

export default function TopBar({ onGlobalNavigate }) {
  const user = useAuthStore((s) => s.user);
  const setView = useAppStore((s) => s.setView);
  const setActiveNav = useAppStore((s) => s.setActiveNav);
  const push = useNotificationStore((s) => s.push);

  return (
    <header className="sticky top-0 z-30 mb-6 flex flex-wrap items-center gap-3 rounded-2xl border border-[rgba(0,170,255,0.12)] bg-[rgba(5,8,22,0.88)] px-4 py-3 backdrop-blur-xl">
      <GlobalSearch onNavigate={onGlobalNavigate} />

      <div className="ml-auto flex items-center gap-2">
        <motion.button
          type="button"
          className="rounded-xl border border-[rgba(0,170,255,0.2)] p-2 text-[#7de3ff]"
          whileHover={{ scale: 1.05 }}
        >
          <HiOutlineSquares2X2 />
        </motion.button>
        <motion.button
          type="button"
          onClick={() =>
            push({
              type: "info",
              title: "Notifications",
              message: "No new alerts",
            })
          }
          className="relative rounded-xl border border-[rgba(0,170,255,0.2)] p-2 text-[#7de3ff]"
          whileHover={{ scale: 1.05 }}
        >
          <HiOutlineBell />
          <span className="absolute right-1 top-1 h-2 w-2 rounded-full bg-[#ff3b5c] shadow-[0_0_8px_#ff3b5c]" />
        </motion.button>
        <button
          type="button"
          onClick={() => {
            setView("account");
            setActiveNav("account");
          }}
          className="flex items-center gap-2 rounded-xl border border-[rgba(0,191,255,0.3)] bg-[rgba(0,191,255,0.06)] px-3 py-1.5"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-[#00bfff] to-[#aa3bff] text-xs font-bold text-[#050816]">
            {(user?.username ?? "G")[0].toUpperCase()}
          </span>
          <span className="hidden text-left text-xs sm:block">
            <span className="block font-semibold text-[#e8f4ff]">
              {user?.username ?? "Guest"}
            </span>
            <span className="text-[#7de3ff]">{user?.plan ?? "Free"} User</span>
          </span>
        </button>
      </div>
    </header>
  );
}
