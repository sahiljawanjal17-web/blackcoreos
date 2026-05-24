import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";
import {
  HiOutlineCog6Tooth,
  HiOutlinePaintBrush,
  HiOutlineShieldCheck,
} from "react-icons/hi2";
import SettingsPage from "./SettingsPage";
import EditingStudioPage from "./EditingStudioPage";
import SecurityCenterPage from "./SecurityCenterPage";

const pageTwoNav = [
  { id: "settings", label: "My Settings", icon: HiOutlineCog6Tooth, color: "#00bfff" },
  { id: "editing-studio", label: "Editing Studio", icon: HiOutlinePaintBrush, color: "#aa3bff" },
  { id: "security", label: "Security Center", icon: HiOutlineShieldCheck, color: "#39ff14" },
];

export default function PageTwo({ onBack }) {
  const [activeSection, setActiveSection] = useState("settings");

  const handleSectionClick = (sectionId) => {
    setActiveSection(sectionId);
  };

  return (
    <div className="flex min-h-screen">
      {/* Top Navigation Bar */}
      <div className="absolute left-0 right-0 top-0 z-30 flex items-center justify-between border-b border-[rgba(0,170,255,0.12)] bg-[rgba(5,8,22,0.8)] backdrop-blur-xl px-4 py-3">
        <div className="flex items-center gap-3">
          <motion.button
            type="button"
            onClick={onBack}
            className="flex items-center gap-2 rounded-xl border border-[rgba(0,191,255,0.35)] bg-[rgba(0,191,255,0.06)] px-3 py-2 text-sm font-semibold text-[#7de3ff]"
            whileHover={{ boxShadow: "0 0 28px rgba(0,191,255,0.35)" }}
            whileTap={{ scale: 0.97 }}
          >
            <span>← Back to Workspace</span>
          </motion.button>
          <motion.button
            type="button"
            onClick={onBack}
            className="text-lg font-bold text-[#00bfff] transition-colors hover:text-[#7de3ff]"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            DevCloud
          </motion.button>
        </div>
        <motion.button
          type="button"
          onClick={onBack}
          className="flex items-center gap-2 rounded-xl border border-[rgba(0,191,255,0.35)] bg-[rgba(0,191,255,0.06)] px-3 py-2 text-sm font-semibold text-[#7de3ff]"
          whileHover={{ boxShadow: "0 0 28px rgba(0,191,255,0.35)" }}
          whileTap={{ scale: 0.97 }}
        >
          <span>Workspace Home</span>
        </motion.button>
      </div>

      {/* Left Sidebar for Page Two */}
      <div className="relative z-20 flex w-64 flex-col border-r border-[rgba(0,170,255,0.12)] bg-[rgba(5,8,22,0.8)] backdrop-blur-xl pt-16">
        {/* Header */}
        <div className="border-b border-[rgba(0,170,255,0.12)] px-4 py-4">
          <h2 className="text-lg font-bold text-[#00bfff]">Control Center</h2>
          <p className="mt-1 text-xs text-[#6d8fa8]">Admin & Configuration</p>
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-1 p-3">
          {pageTwoNav.map((item) => {
            const Icon = item.icon;
            const isActive = activeSection === item.id;
            return (
              <motion.button
                key={item.id}
                type="button"
                onClick={() => handleSectionClick(item.id)}
                className={`group relative flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-medium transition-all ${
                  isActive
                    ? "text-[#7de3ff]"
                    : "text-[#8ba4b8] hover:text-[#c8ecff]"
                }`}
                whileHover={{ x: 4 }}
                whileTap={{ scale: 0.98 }}
              >
                {isActive && (
                  <motion.span
                    layoutId="page-two-active"
                    className="absolute inset-0 rounded-xl border border-[rgba(0,191,255,0.35)] bg-[rgba(0,191,255,0.1)] shadow-[0_0_20px_rgba(0,191,255,0.2)]"
                  />
                )}
                {isActive && (
                  <span className="absolute left-0 top-1/2 h-8 w-1 -translate-y-1/2 rounded-r-full bg-[#00bfff] shadow-[0_0_12px_#00bfff]" />
                )}
                <Icon
                  className={`relative z-10 text-lg ${isActive ? "text-[#00bfff]" : "text-[#5a8aaa]"}`}
                  style={{ color: isActive ? item.color : undefined }}
                />
                <span className="relative z-10">{item.label}</span>
              </motion.button>
            );
          })}
        </nav>

        {/* Back Button */}
        <div className="border-t border-[rgba(0,170,255,0.12)] p-3">
          <motion.button
            type="button"
            onClick={onBack}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-[rgba(0,191,255,0.35)] bg-[rgba(0,191,255,0.06)] px-3 py-3 text-sm font-semibold text-[#7de3ff]"
            whileHover={{ boxShadow: "0 0 28px rgba(0,191,255,0.35)" }}
            whileTap={{ scale: 0.97 }}
          >
            <span>← Back to Dashboard</span>
          </motion.button>
        </div>
      </div>

      {/* Right Content Area */}
      <div className="flex-1 overflow-y-auto">
        <div className="mx-auto max-w-[1400px] px-4 py-6 md:px-8 lg:px-10">
          <AnimatePresence mode="wait" initial={false}>
            {activeSection === "settings" && (
              <motion.div
                key="page-two-settings"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3 }}
              >
                <SettingsPage onBack={onBack} />
              </motion.div>
            )}
            {activeSection === "editing-studio" && (
              <motion.div
                key="page-two-editing-studio"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3 }}
              >
                <EditingStudioPage onBack={onBack} />
              </motion.div>
            )}
            {activeSection === "security" && (
              <motion.div
                key="page-two-security"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3 }}
              >
                <SecurityCenterPage onBack={onBack} />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
