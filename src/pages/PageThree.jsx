import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";
import {
  HiOutlineUser,
  HiOutlineShieldCheck,
  HiOutlineLockClosed,
  HiOutlineDevicePhoneMobile,
  HiOutlineCloud,
  HiOutlineEnvelope,
  HiOutlinePaintBrush,
  HiOutlineLink,
  HiOutlineTrash,
} from "react-icons/hi2";
import { useAccountTheme } from "../account/useAccountTheme";
import AppearanceSection from "../account/sections/AppearanceSection";
import BackupSection from "../account/sections/BackupSection";
import ConnectedAccountsSection from "../account/sections/ConnectedAccountsSection";
import DeleteAccountSection from "../account/sections/DeleteAccountSection";
import DevicesSection from "../account/sections/DevicesSection";
import NotificationsSection from "../account/sections/NotificationsSection";
import PrivacySection from "../account/sections/PrivacySection";
import ProfileSection from "../account/sections/ProfileSection";
import SecuritySection from "../account/sections/SecuritySection";

const CONNECTED_ACCOUNTS_ENABLED = false;

const accountNav = [
  { id: "profile", label: "Profile Overview", icon: HiOutlineUser, color: "#00bfff" },
  { id: "security", label: "Security & Password", icon: HiOutlineShieldCheck, color: "#39ff14" },
  { id: "privacy", label: "Privacy Settings", icon: HiOutlineLockClosed, color: "#ff6b6b" },
  { id: "devices", label: "Devices & Sessions", icon: HiOutlineDevicePhoneMobile, color: "#aa3bff" },
  { id: "backup", label: "Backup & Recovery", icon: HiOutlineCloud, color: "#00bfff" },
  { id: "notifications", label: "Email & Notifications", icon: HiOutlineEnvelope, color: "#ff6b6b" },
  { id: "appearance", label: "Appearance", icon: HiOutlinePaintBrush, color: "#aa3bff" },
  ...(CONNECTED_ACCOUNTS_ENABLED
    ? [{ id: "connected", label: "Connected Accounts", icon: HiOutlineLink, color: "#39ff14" }]
    : []),
  { id: "delete", label: "Delete Account", icon: HiOutlineTrash, color: "#ff4444" },
];

const sectionComponents = {
  profile: ProfileSection,
  security: SecuritySection,
  privacy: PrivacySection,
  devices: DevicesSection,
  backup: BackupSection,
  notifications: NotificationsSection,
  appearance: AppearanceSection,
  connected: ConnectedAccountsSection,
  delete: DeleteAccountSection,
};

export default function PageThree({ onBack }) {
  const [activeSection, setActiveSection] = useState("profile");
  useAccountTheme();

  const handleSectionClick = (sectionId) => {
    if (sectionId === "connected" && !CONNECTED_ACCOUNTS_ENABLED) return;
    setActiveSection(sectionId);
  };

  const ActiveComponent = sectionComponents[activeSection] ?? ProfileSection;

  return (
    <div className="flex min-h-screen">
      <div className="absolute left-0 right-0 top-0 z-30 flex items-center justify-between border-b border-[rgba(0,170,255,0.12)] bg-[rgba(5,8,22,0.8)] backdrop-blur-xl px-4 py-3">
        <div className="flex items-center gap-3">
          <motion.button
            type="button"
            onClick={onBack}
            className="flex items-center gap-2 rounded-xl border border-[rgba(0,191,255,0.35)] bg-[rgba(0,191,255,0.06)] px-3 py-2 text-sm font-semibold text-[#7de3ff]"
            whileHover={{ boxShadow: "0 0 28px rgba(0,191,255,0.35)" }}
            whileTap={{ scale: 0.97 }}
          >
            <span>← Back to Dashboard</span>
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
          <span>Dashboard Home</span>
        </motion.button>
      </div>

      <div className="relative z-20 flex w-64 flex-col border-r border-[rgba(0,170,255,0.12)] bg-[rgba(5,8,22,0.8)] backdrop-blur-xl pt-16">
        <div className="border-b border-[rgba(0,170,255,0.12)] px-4 py-4">
          <h2 className="text-lg font-bold text-[#00bfff]">Account Center</h2>
          <p className="mt-1 text-xs text-[#6d8fa8]">Manage Your Account</p>
        </div>

        <nav className="flex-1 space-y-1 p-3">
          {accountNav.map((item) => {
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
                    layoutId="page-three-active"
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
      </div>

      <div className="flex-1 overflow-y-auto pt-16">
        <div className="mx-auto max-w-[1400px] px-4 py-6 md:px-8 lg:px-10">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={activeSection}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
            >
              {activeSection === "profile" ? (
                <ProfileSection onNavigate={setActiveSection} />
              ) : activeSection === "delete" ? (
                <DeleteAccountSection onDeleted={onBack} />
              ) : (
                <ActiveComponent />
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
