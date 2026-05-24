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
  HiOutlinePencil,
  HiOutlineCamera,
  HiOutlineArrowUpTray,
  HiOutlineCheckCircle,
  HiOutlineStar,
  HiOutlineCodeBracket,
  HiOutlineGlobeAlt,
  HiOutlineBuildingOffice2,
  HiOutlineCalendar,
  HiOutlineIdentification,
  HiOutlinePhone,
  HiOutlineMapPin,
  HiOutlineKey,
  HiOutlineBell,
  HiOutlineEye,
  HiOutlineEyeSlash,
} from "react-icons/hi2";

const accountNav = [
  { id: "profile", label: "Profile Overview", icon: HiOutlineUser, color: "#00bfff" },
  { id: "security", label: "Security & Password", icon: HiOutlineShieldCheck, color: "#39ff14" },
  { id: "privacy", label: "Privacy Settings", icon: HiOutlineLockClosed, color: "#ff6b6b" },
  { id: "devices", label: "Devices & Sessions", icon: HiOutlineDevicePhoneMobile, color: "#aa3bff" },
  { id: "backup", label: "Backup & Recovery", icon: HiOutlineCloud, color: "#00bfff" },
  { id: "notifications", label: "Email & Notifications", icon: HiOutlineEnvelope, color: "#ff6b6b" },
  { id: "appearance", label: "Appearance", icon: HiOutlinePaintBrush, color: "#aa3bff" },
  { id: "connected", label: "Connected Accounts", icon: HiOutlineLink, color: "#39ff14" },
  { id: "delete", label: "Delete Account", icon: HiOutlineTrash, color: "#ff4444" },
];

export default function PageThree({ onBack }) {
  const [activeSection, setActiveSection] = useState("profile");
  const [showPassword, setShowPassword] = useState(false);
  const [editMode, setEditMode] = useState(false);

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

      {/* Left Sidebar for Page Three */}
      <div className="relative z-20 flex w-64 flex-col border-r border-[rgba(0,170,255,0.12)] bg-[rgba(5,8,22,0.8)] backdrop-blur-xl pt-16">
        {/* Header */}
        <div className="border-b border-[rgba(0,170,255,0.12)] px-4 py-4">
          <h2 className="text-lg font-bold text-[#00bfff]">Account Center</h2>
          <p className="mt-1 text-xs text-[#6d8fa8]">Manage Your Account</p>
        </div>

        {/* Navigation */}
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

      {/* Right Content Area */}
      <div className="flex-1 overflow-y-auto pt-16">
        <div className="mx-auto max-w-[1400px] px-4 py-6 md:px-8 lg:px-10">
          <AnimatePresence mode="wait" initial={false}>
            {activeSection === "profile" && (
              <motion.div
                key="page-three-profile"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3 }}
                className="space-y-6"
              >
                {/* Profile Header */}
                <div className="glass-panel rounded-2xl border border-[rgba(0,191,255,0.35)] bg-[rgba(5,8,22,0.6)] p-6 shadow-[0_0_40px_rgba(0,191,255,0.15)]">
                  <div className="flex items-start gap-6">
                    <div className="relative">
                      <div className="flex h-24 w-24 items-center justify-center rounded-full border-2 border-[rgba(0,191,255,0.5)] bg-[rgba(0,191,255,0.1)] shadow-[0_0_20px_rgba(0,191,255,0.3)]">
                        <HiOutlineUser className="h-12 w-12 text-[#00bfff]" />
                      </div>
                      <motion.button
                        type="button"
                        className="absolute -bottom-2 -right-2 flex h-8 w-8 items-center justify-center rounded-full border border-[rgba(0,191,255,0.5)] bg-[rgba(0,191,255,0.2)] text-[#00bfff] shadow-[0_0_15px_rgba(0,191,255,0.4)]"
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                      >
                        <HiOutlineCamera className="h-4 w-4" />
                      </motion.button>
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-3">
                        <h1 className="text-2xl font-bold text-white">DevCloud User</h1>
                        <span className="flex items-center gap-1 rounded-full border border-[rgba(255,215,0,0.5)] bg-[rgba(255,215,0,0.1)] px-2 py-0.5 text-xs font-semibold text-[#ffd700]">
                          <HiOutlineStar className="h-3 w-3" />
                          Premium
                        </span>
                        <HiOutlineCheckCircle className="h-5 w-5 text-[#39ff14]" title="Verified" />
                      </div>
                      <p className="mt-1 text-sm text-[#6d8fa8]">Full Stack Developer</p>
                      <div className="mt-3 flex flex-wrap gap-4 text-xs text-[#8ba4b8]">
                        <span className="flex items-center gap-1">
                          <HiOutlineEnvelope className="h-4 w-4" />
                          user@devcloud.com
                        </span>
                        <span className="flex items-center gap-1">
                          <HiOutlinePhone className="h-4 w-4" />
                          +1 234 567 890
                        </span>
                        <span className="flex items-center gap-1">
                          <HiOutlineMapPin className="h-4 w-4" />
                          San Francisco, CA
                        </span>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <motion.button
                        type="button"
                        className="flex items-center gap-2 rounded-xl border border-[rgba(0,191,255,0.35)] bg-[rgba(0,191,255,0.06)] px-4 py-2 text-sm font-semibold text-[#7de3ff]"
                        whileHover={{ boxShadow: "0 0 28px rgba(0,191,255,0.35)" }}
                        whileTap={{ scale: 0.97 }}
                      >
                        <HiOutlinePencil className="h-4 w-4" />
                        Edit Profile
                      </motion.button>
                      <motion.button
                        type="button"
                        className="flex items-center gap-2 rounded-xl border border-[rgba(0,191,255,0.35)] bg-[rgba(0,191,255,0.06)] px-4 py-2 text-sm font-semibold text-[#7de3ff]"
                        whileHover={{ boxShadow: "0 0 28px rgba(0,191,255,0.35)" }}
                        whileTap={{ scale: 0.97 }}
                      >
                        <HiOutlineArrowUpTray className="h-4 w-4" />
                        Upload Cover
                      </motion.button>
                    </div>
                  </div>
                </div>

                {/* Account Stats */}
                <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
                  {[
                    { label: "Workspaces", value: "12", icon: HiOutlineBuildingOffice2, color: "#00bfff" },
                    { label: "Storage Used", value: "45.2 GB", icon: HiOutlineCloud, color: "#39ff14" },
                    { label: "Projects", value: "28", icon: HiOutlineCodeBracket, color: "#aa3bff" },
                    { label: "Account Status", value: "Active", icon: HiOutlineCheckCircle, color: "#00bfff" },
                  ].map((stat, index) => {
                    const Icon = stat.icon;
                    return (
                      <motion.div
                        key={index}
                        className="glass-panel rounded-xl border border-[rgba(0,191,255,0.25)] bg-[rgba(5,8,22,0.5)] p-4 shadow-[0_0_20px_rgba(0,191,255,0.1)]"
                        whileHover={{ scale: 1.02, boxShadow: "0 0 30px rgba(0,191,255,0.2)" }}
                      >
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-[rgba(0,191,255,0.3)] bg-[rgba(0,191,255,0.1)]">
                            <Icon className="h-5 w-5 text-[#00bfff]" style={{ color: stat.color }} />
                          </div>
                          <div>
                            <p className="text-xs text-[#6d8fa8]">{stat.label}</p>
                            <p className="text-lg font-bold text-white">{stat.value}</p>
                          </div>
                        </div>
                      </motion.div>
                    );
                  })}
                </div>

                {/* Personal Information */}
                <div className="glass-panel rounded-2xl border border-[rgba(0,191,255,0.35)] bg-[rgba(5,8,22,0.6)] p-6 shadow-[0_0_40px_rgba(0,191,255,0.15)]">
                  <h2 className="mb-4 text-lg font-bold text-[#00bfff]">Personal Information</h2>
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    {[
                      { label: "Username", value: "devcloud_user", icon: HiOutlineIdentification },
                      { label: "First Name", value: "John", icon: HiOutlineUser },
                      { label: "Last Name", value: "Doe", icon: HiOutlineUser },
                      { label: "Display Name", value: "DevCloud User", icon: HiOutlineUser },
                      { label: "Bio", value: "Full Stack Developer", icon: HiOutlineCodeBracket },
                      { label: "Date of Birth", value: "01/01/1990", icon: HiOutlineCalendar },
                      { label: "Gender", value: "Male", icon: HiOutlineUser },
                      { label: "Country", value: "United States", icon: HiOutlineGlobeAlt },
                      { label: "Language", value: "English", icon: HiOutlineGlobeAlt },
                      { label: "Website", value: "https://devcloud.com", icon: HiOutlineLink },
                    ].map((field, index) => {
                      const Icon = field.icon;
                      return (
                        <div key={index} className="space-y-1">
                          <label className="flex items-center gap-2 text-xs text-[#6d8fa8]">
                            <Icon className="h-3 w-3" />
                            {field.label}
                          </label>
                          <input
                            type="text"
                            defaultValue={field.value}
                            className="w-full rounded-lg border border-[rgba(0,191,255,0.25)] bg-[rgba(5,8,22,0.5)] px-3 py-2 text-sm text-white transition-all focus:border-[rgba(0,191,255,0.5)] focus:shadow-[0_0_20px_rgba(0,191,255,0.2)] focus:outline-none"
                          />
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Quick Actions */}
                <div className="glass-panel rounded-2xl border border-[rgba(0,191,255,0.35)] bg-[rgba(5,8,22,0.6)] p-6 shadow-[0_0_40px_rgba(0,191,255,0.15)]">
                  <h2 className="mb-4 text-lg font-bold text-[#00bfff]">Quick Actions</h2>
                  <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                    {[
                      { label: "Change Password", icon: HiOutlineKey, color: "#ff6b6b" },
                      { label: "Enable 2FA", icon: HiOutlineShieldCheck, color: "#39ff14" },
                      { label: "Manage Devices", icon: HiOutlineDevicePhoneMobile, color: "#aa3bff" },
                      { label: "Privacy Controls", icon: HiOutlineLockClosed, color: "#ff6b6b" },
                      { label: "Export Data", icon: HiOutlineCloud, color: "#00bfff" },
                      { label: "Delete Account", icon: HiOutlineTrash, color: "#ff4444" },
                    ].map((action, index) => {
                      const Icon = action.icon;
                      return (
                        <motion.button
                          key={index}
                          type="button"
                          className="flex items-center gap-3 rounded-xl border border-[rgba(0,191,255,0.25)] bg-[rgba(5,8,22,0.5)] px-4 py-3 text-left text-sm font-medium text-[#8ba4b8] transition-all hover:border-[rgba(0,191,255,0.5)] hover:bg-[rgba(0,191,255,0.1)] hover:text-[#7de3ff]"
                          whileHover={{ scale: 1.02, boxShadow: "0 0 20px_rgba(0,191,255,0.2)" }}
                          whileTap={{ scale: 0.98 }}
                        >
                          <Icon className="h-5 w-5" style={{ color: action.color }} />
                          <span>{action.label}</span>
                        </motion.button>
                      );
                    })}
                  </div>
                </div>
              </motion.div>
            )}

            {activeSection === "security" && (
              <motion.div
                key="page-three-security"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3 }}
                className="space-y-6"
              >
                <div className="glass-panel rounded-2xl border border-[rgba(0,191,255,0.35)] bg-[rgba(5,8,22,0.6)] p-6 shadow-[0_0_40px_rgba(0,191,255,0.15)]">
                  <h2 className="mb-4 text-lg font-bold text-[#00bfff]">Security & Password</h2>
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <label className="text-sm text-[#6d8fa8]">Current Password</label>
                      <div className="relative">
                        <input
                          type={showPassword ? "text" : "password"}
                          className="w-full rounded-lg border border-[rgba(0,191,255,0.25)] bg-[rgba(5,8,22,0.5)] px-4 py-3 text-sm text-white transition-all focus:border-[rgba(0,191,255,0.5)] focus:shadow-[0_0_20px_rgba(0,191,255,0.2)] focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6d8fa8] hover:text-[#00bfff]"
                        >
                          {showPassword ? <HiOutlineEyeSlash className="h-5 w-5" /> : <HiOutlineEye className="h-5 w-5" />}
                        </button>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm text-[#6d8fa8]">New Password</label>
                      <input
                        type="password"
                        className="w-full rounded-lg border border-[rgba(0,191,255,0.25)] bg-[rgba(5,8,22,0.5)] px-4 py-3 text-sm text-white transition-all focus:border-[rgba(0,191,255,0.5)] focus:shadow-[0_0_20px_rgba(0,191,255,0.2)] focus:outline-none"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm text-[#6d8fa8]">Confirm New Password</label>
                      <input
                        type="password"
                        className="w-full rounded-lg border border-[rgba(0,191,255,0.25)] bg-[rgba(5,8,22,0.5)] px-4 py-3 text-sm text-white transition-all focus:border-[rgba(0,191,255,0.5)] focus:shadow-[0_0_20px_rgba(0,191,255,0.2)] focus:outline-none"
                      />
                    </div>
                    <motion.button
                      type="button"
                      className="w-full rounded-xl border border-[rgba(0,191,255,0.35)] bg-[rgba(0,191,255,0.1)] px-4 py-3 text-sm font-semibold text-[#7de3ff]"
                      whileHover={{ boxShadow: "0 0 28px rgba(0,191,255,0.35)" }}
                      whileTap={{ scale: 0.98 }}
                    >
                      Update Password
                    </motion.button>
                  </div>
                </div>

                <div className="glass-panel rounded-2xl border border-[rgba(0,191,255,0.35)] bg-[rgba(5,8,22,0.6)] p-6 shadow-[0_0_40px_rgba(0,191,255,0.15)]">
                  <h2 className="mb-4 text-lg font-bold text-[#00bfff]">Two-Factor Authentication</h2>
                  <div className="flex items-center justify-between rounded-xl border border-[rgba(0,191,255,0.25)] bg-[rgba(5,8,22,0.5)] p-4">
                    <div>
                      <p className="text-sm font-medium text-white">Enable 2FA</p>
                      <p className="text-xs text-[#6d8fa8]">Add an extra layer of security</p>
                    </div>
                    <motion.button
                      type="button"
                      className="rounded-lg border border-[rgba(57,255,20,0.5)] bg-[rgba(57,255,20,0.1)] px-4 py-2 text-sm font-semibold text-[#39ff14]"
                      whileHover={{ boxShadow: "0 0 20px rgba(57,255,20,0.3)" }}
                      whileTap={{ scale: 0.95 }}
                    >
                      Enable
                    </motion.button>
                  </div>
                </div>
              </motion.div>
            )}

            {activeSection === "privacy" && (
              <motion.div
                key="page-three-privacy"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3 }}
                className="space-y-6"
              >
                <div className="glass-panel rounded-2xl border border-[rgba(0,191,255,0.35)] bg-[rgba(5,8,22,0.6)] p-6 shadow-[0_0_40px_rgba(0,191,255,0.15)]">
                  <h2 className="mb-4 text-lg font-bold text-[#00bfff]">Privacy Settings</h2>
                  <div className="space-y-4">
                    {[
                      { label: "Private Mode", desc: "Hide your profile from others" },
                      { label: "Hide Online Status", desc: "Don't show when you're online" },
                      { label: "Hide Activity", desc: "Hide your recent activity" },
                      { label: "Block Search Engines", desc: "Prevent search engines from indexing" },
                    ].map((item, index) => (
                      <div key={index} className="flex items-center justify-between rounded-xl border border-[rgba(0,191,255,0.25)] bg-[rgba(5,8,22,0.5)] p-4">
                        <div>
                          <p className="text-sm font-medium text-white">{item.label}</p>
                          <p className="text-xs text-[#6d8fa8]">{item.desc}</p>
                        </div>
                        <motion.button
                          type="button"
                          className="h-6 w-11 rounded-full bg-[rgba(0,191,255,0.2)] p-1 transition-colors"
                          whileTap={{ scale: 0.95 }}
                        >
                          <div className="h-4 w-4 rounded-full bg-[#6d8fa8] transition-all" />
                        </motion.button>
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}

            {activeSection === "devices" && (
              <motion.div
                key="page-three-devices"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3 }}
                className="space-y-6"
              >
                <div className="glass-panel rounded-2xl border border-[rgba(0,191,255,0.35)] bg-[rgba(5,8,22,0.6)] p-6 shadow-[0_0_40px_rgba(0,191,255,0.15)]">
                  <h2 className="mb-4 text-lg font-bold text-[#00bfff]">Devices & Sessions</h2>
                  <div className="space-y-3">
                    {[
                      { device: "Windows PC - Chrome", location: "San Francisco, CA", status: "Active", current: true },
                      { device: "iPhone 14 Pro - Safari", location: "San Francisco, CA", status: "Active", current: false },
                      { device: "MacBook Pro - Chrome", location: "New York, NY", status: "Active", current: false },
                    ].map((item, index) => (
                      <div key={index} className="flex items-center justify-between rounded-xl border border-[rgba(0,191,255,0.25)] bg-[rgba(5,8,22,0.5)] p-4">
                        <div className="flex items-center gap-3">
                          <HiOutlineDevicePhoneMobile className="h-5 w-5 text-[#00bfff]" />
                          <div>
                            <p className="text-sm font-medium text-white">{item.device}</p>
                            <p className="text-xs text-[#6d8fa8]">{item.location}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          {item.current && (
                            <span className="rounded-full border border-[rgba(57,255,20,0.5)] bg-[rgba(57,255,20,0.1)] px-2 py-0.5 text-xs text-[#39ff14]">
                              Current
                            </span>
                          )}
                          <motion.button
                            type="button"
                            className="rounded-lg border border-[rgba(255,68,68,0.5)] bg-[rgba(255,68,68,0.1)] px-3 py-1 text-xs font-semibold text-[#ff4444]"
                            whileHover={{ boxShadow: "0 0 15px rgba(255,68,68,0.3)" }}
                            whileTap={{ scale: 0.95 }}
                          >
                            Revoke
                          </motion.button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}

            {activeSection === "backup" && (
              <motion.div
                key="page-three-backup"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3 }}
                className="space-y-6"
              >
                <div className="glass-panel rounded-2xl border border-[rgba(0,191,255,0.35)] bg-[rgba(5,8,22,0.6)] p-6 shadow-[0_0_40px_rgba(0,191,255,0.15)]">
                  <h2 className="mb-4 text-lg font-bold text-[#00bfff]">Backup & Recovery</h2>
                  <div className="space-y-4">
                    <div className="rounded-xl border border-[rgba(0,191,255,0.25)] bg-[rgba(5,8,22,0.5)] p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm font-medium text-white">Auto Backup</p>
                          <p className="text-xs text-[#6d8fa8]">Last backup: 2 hours ago</p>
                        </div>
                        <span className="rounded-full border border-[rgba(57,255,20,0.5)] bg-[rgba(57,255,20,0.1)] px-2 py-0.5 text-xs text-[#39ff14]">
                          Enabled
                        </span>
                      </div>
                    </div>
                    <motion.button
                      type="button"
                      className="w-full rounded-xl border border-[rgba(0,191,255,0.35)] bg-[rgba(0,191,255,0.1)] px-4 py-3 text-sm font-semibold text-[#7de3ff]"
                      whileHover={{ boxShadow: "0 0 28px rgba(0,191,255,0.35)" }}
                      whileTap={{ scale: 0.98 }}
                    >
                      Create Manual Backup
                    </motion.button>
                    <motion.button
                      type="button"
                      className="w-full rounded-xl border border-[rgba(0,191,255,0.35)] bg-[rgba(0,191,255,0.1)] px-4 py-3 text-sm font-semibold text-[#7de3ff]"
                      whileHover={{ boxShadow: "0 0 28px rgba(0,191,255,0.35)" }}
                      whileTap={{ scale: 0.98 }}
                    >
                      Restore from Backup
                    </motion.button>
                  </div>
                </div>
              </motion.div>
            )}

            {activeSection === "notifications" && (
              <motion.div
                key="page-three-notifications"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3 }}
                className="space-y-6"
              >
                <div className="glass-panel rounded-2xl border border-[rgba(0,191,255,0.35)] bg-[rgba(5,8,22,0.6)] p-6 shadow-[0_0_40px_rgba(0,191,255,0.15)]">
                  <h2 className="mb-4 text-lg font-bold text-[#00bfff]">Email & Notifications</h2>
                  <div className="space-y-4">
                    {[
                      { label: "Email Notifications", desc: "Receive email updates" },
                      { label: "Push Notifications", desc: "Receive push notifications" },
                      { label: "Security Alerts", desc: "Get notified about security events" },
                      { label: "Activity Digest", desc: "Weekly activity summary" },
                    ].map((item, index) => (
                      <div key={index} className="flex items-center justify-between rounded-xl border border-[rgba(0,191,255,0.25)] bg-[rgba(5,8,22,0.5)] p-4">
                        <div>
                          <p className="text-sm font-medium text-white">{item.label}</p>
                          <p className="text-xs text-[#6d8fa8]">{item.desc}</p>
                        </div>
                        <motion.button
                          type="button"
                          className="h-6 w-11 rounded-full bg-[rgba(0,191,255,0.2)] p-1 transition-colors"
                          whileTap={{ scale: 0.95 }}
                        >
                          <div className="h-4 w-4 rounded-full bg-[#6d8fa8] transition-all" />
                        </motion.button>
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}

            {activeSection === "appearance" && (
              <motion.div
                key="page-three-appearance"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3 }}
                className="space-y-6"
              >
                <div className="glass-panel rounded-2xl border border-[rgba(0,191,255,0.35)] bg-[rgba(5,8,22,0.6)] p-6 shadow-[0_0_40px_rgba(0,191,255,0.15)]">
                  <h2 className="mb-4 text-lg font-bold text-[#00bfff]">Appearance</h2>
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <label className="text-sm text-[#6d8fa8]">Theme</label>
                      <select className="w-full rounded-lg border border-[rgba(0,191,255,0.25)] bg-[rgba(5,8,22,0.5)] px-4 py-3 text-sm text-white transition-all focus:border-[rgba(0,191,255,0.5)] focus:shadow-[0_0_20px_rgba(0,191,255,0.2)] focus:outline-none">
                        <option>Dark (Default)</option>
                        <option>Light</option>
                        <option>System</option>
                      </select>
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm text-[#6d8fa8]">Accent Color</label>
                      <div className="flex gap-3">
                        {["#00bfff", "#39ff14", "#ff6b6b", "#aa3bff", "#ffd700"].map((color, index) => (
                          <motion.button
                            key={index}
                            type="button"
                            className="h-8 w-8 rounded-full border-2 border-transparent transition-all hover:scale-110"
                            style={{ backgroundColor: color }}
                            whileHover={{ boxShadow: `0 0 20px ${color}` }}
                            whileTap={{ scale: 0.9 }}
                          />
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {activeSection === "connected" && (
              <motion.div
                key="page-three-connected"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3 }}
                className="space-y-6"
              >
                <div className="glass-panel rounded-2xl border border-[rgba(0,191,255,0.35)] bg-[rgba(5,8,22,0.6)] p-6 shadow-[0_0_40px_rgba(0,191,255,0.15)]">
                  <h2 className="mb-4 text-lg font-bold text-[#00bfff]">Connected Accounts</h2>
                  <div className="space-y-3">
                    {[
                      { provider: "GitHub", status: "Connected", icon: "🐙" },
                      { provider: "Google", status: "Connected", icon: "🔷" },
                      { provider: "Twitter", status: "Not Connected", icon: "🐦" },
                    ].map((item, index) => (
                      <div key={index} className="flex items-center justify-between rounded-xl border border-[rgba(0,191,255,0.25)] bg-[rgba(5,8,22,0.5)] p-4">
                        <div className="flex items-center gap-3">
                          <span className="text-2xl">{item.icon}</span>
                          <div>
                            <p className="text-sm font-medium text-white">{item.provider}</p>
                            <p className={`text-xs ${item.status === "Connected" ? "text-[#39ff14]" : "text-[#6d8fa8]"}`}>
                              {item.status}
                            </p>
                          </div>
                        </div>
                        <motion.button
                          type="button"
                          className={`rounded-lg border px-3 py-1 text-xs font-semibold ${
                            item.status === "Connected"
                              ? "border-[rgba(255,68,68,0.5)] bg-[rgba(255,68,68,0.1)] text-[#ff4444]"
                              : "border-[rgba(0,191,255,0.5)] bg-[rgba(0,191,255,0.1)] text-[#00bfff]"
                          }`}
                          whileHover={{ boxShadow: "0 0 15px rgba(0,191,255,0.3)" }}
                          whileTap={{ scale: 0.95 }}
                        >
                          {item.status === "Connected" ? "Disconnect" : "Connect"}
                        </motion.button>
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}

            {activeSection === "delete" && (
              <motion.div
                key="page-three-delete"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3 }}
                className="space-y-6"
              >
                <div className="glass-panel rounded-2xl border border-[rgba(255,68,68,0.35)] bg-[rgba(5,8,22,0.6)] p-6 shadow-[0_0_40px_rgba(255,68,68,0.15)]">
                  <h2 className="mb-4 text-lg font-bold text-[#ff4444]">Delete Account</h2>
                  <div className="space-y-4">
                    <p className="text-sm text-[#6d8fa8]">
                      Warning: This action is irreversible. All your data will be permanently deleted.
                    </p>
                    <div className="space-y-2">
                      <label className="text-sm text-[#6d8fa8]">Type "DELETE" to confirm</label>
                      <input
                        type="text"
                        className="w-full rounded-lg border border-[rgba(255,68,68,0.25)] bg-[rgba(5,8,22,0.5)] px-4 py-3 text-sm text-white transition-all focus:border-[rgba(255,68,68,0.5)] focus:shadow-[0_0_20px_rgba(255,68,68,0.2)] focus:outline-none"
                      />
                    </div>
                    <motion.button
                      type="button"
                      className="w-full rounded-xl border border-[rgba(255,68,68,0.5)] bg-[rgba(255,68,68,0.1)] px-4 py-3 text-sm font-semibold text-[#ff4444]"
                      whileHover={{ boxShadow: "0 0 28px rgba(255,68,68,0.35)" }}
                      whileTap={{ scale: 0.98 }}
                    >
                      Delete Account Permanently
                    </motion.button>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
