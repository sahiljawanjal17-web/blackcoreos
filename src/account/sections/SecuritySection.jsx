import { motion } from "framer-motion";
import { useState } from "react";
import { HiOutlineEye, HiOutlineEyeSlash } from "react-icons/hi2";
import {
  hashPassword,
  useAccountStore,
} from "../../stores/useAccountStore";
import { useNotificationStore } from "../../stores/useNotificationStore";
import { validatePasswordUpdate } from "../accountValidation";

export default function SecuritySection() {
  const security = useAccountStore((s) => s.security);
  const updatePassword = useAccountStore((s) => s.updatePassword);
  const toggleTwoFactor = useAccountStore((s) => s.toggleTwoFactor);
  const pushToast = useNotificationStore((s) => s.push);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [errors, setErrors] = useState({});
  const [saveState, setSaveState] = useState("idle");

  const handleUpdate = async () => {
    const validation = validatePasswordUpdate({
      currentPassword,
      newPassword,
      confirmPassword,
      storedHash: security.passwordHash,
      hashFn: hashPassword,
    });
    setErrors(validation);
    if (Object.keys(validation).length) {
      setSaveState("error");
      pushToast({ type: "error", title: "Password", message: Object.values(validation)[0] });
      return;
    }
    setSaveState("saving");
    await new Promise((r) => setTimeout(r, 500));
    await updatePassword({ currentPassword, newPassword });
    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
    setSaveState("success");
    pushToast({ type: "success", title: "Security", message: "Password updated" });
    setTimeout(() => setSaveState("idle"), 2000);
  };

  const handle2FA = () => {
    const enabled = toggleTwoFactor();
    pushToast({
      type: "success",
      title: "2FA",
      message: enabled ? "Two-factor authentication enabled" : "Two-factor authentication disabled",
    });
  };

  return (
    <div className="space-y-6">
      <div className="glass-panel rounded-2xl border border-[rgba(0,191,255,0.35)] bg-[rgba(5,8,22,0.6)] p-6 shadow-[0_0_40px_rgba(0,191,255,0.15)]">
        <h2 className="mb-4 text-lg font-bold text-[#00bfff]">Security & Password</h2>
        <div className="space-y-4">
          <div className="space-y-2">
            <label className="text-sm text-[#6d8fa8]">Current Password</label>
            <div className="relative">
              <input
                type={showCurrent ? "text" : "password"}
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className="w-full rounded-lg border border-[rgba(0,191,255,0.25)] bg-[rgba(5,8,22,0.5)] px-4 py-3 text-sm text-white transition-all focus:border-[rgba(0,191,255,0.5)] focus:shadow-[0_0_20px_rgba(0,191,255,0.2)] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowCurrent(!showCurrent)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6d8fa8] hover:text-[#00bfff]"
              >
                {showCurrent ? <HiOutlineEyeSlash className="h-5 w-5" /> : <HiOutlineEye className="h-5 w-5" />}
              </button>
            </div>
            {errors.currentPassword && (
              <p className="text-xs text-[#ff4444]">{errors.currentPassword}</p>
            )}
          </div>
          <div className="space-y-2">
            <label className="text-sm text-[#6d8fa8]">New Password</label>
            <div className="relative">
              <input
                type={showNew ? "text" : "password"}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full rounded-lg border border-[rgba(0,191,255,0.25)] bg-[rgba(5,8,22,0.5)] px-4 py-3 text-sm text-white transition-all focus:border-[rgba(0,191,255,0.5)] focus:shadow-[0_0_20px_rgba(0,191,255,0.2)] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowNew(!showNew)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6d8fa8] hover:text-[#00bfff]"
              >
                {showNew ? <HiOutlineEyeSlash className="h-5 w-5" /> : <HiOutlineEye className="h-5 w-5" />}
              </button>
            </div>
            {errors.newPassword && (
              <p className="text-xs text-[#ff4444]">{errors.newPassword}</p>
            )}
          </div>
          <div className="space-y-2">
            <label className="text-sm text-[#6d8fa8]">Confirm New Password</label>
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="w-full rounded-lg border border-[rgba(0,191,255,0.25)] bg-[rgba(5,8,22,0.5)] px-4 py-3 text-sm text-white transition-all focus:border-[rgba(0,191,255,0.5)] focus:shadow-[0_0_20px_rgba(0,191,255,0.2)] focus:outline-none"
            />
            {errors.confirmPassword && (
              <p className="text-xs text-[#ff4444]">{errors.confirmPassword}</p>
            )}
          </div>
          <motion.button
            type="button"
            onClick={handleUpdate}
            disabled={saveState === "saving"}
            className="w-full rounded-xl border border-[rgba(0,191,255,0.35)] bg-[rgba(0,191,255,0.1)] px-4 py-3 text-sm font-semibold text-[#7de3ff] disabled:opacity-50"
            whileHover={{ boxShadow: "0 0 28px rgba(0,191,255,0.35)" }}
            whileTap={{ scale: 0.98 }}
          >
            {saveState === "saving"
              ? "Updating…"
              : saveState === "success"
                ? "Password Updated"
                : saveState === "error"
                  ? "Try Again"
                  : "Update Password"}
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
          <div className="flex items-center gap-3">
            <motion.span
              layout
              className={`rounded-full border px-3 py-1 text-xs font-semibold ${
                security.twoFactorEnabled
                  ? "border-[rgba(57,255,20,0.5)] bg-[rgba(57,255,20,0.1)] text-[#39ff14]"
                  : "border-[rgba(109,143,168,0.5)] bg-[rgba(109,143,168,0.1)] text-[#6d8fa8]"
              }`}
            >
              {security.twoFactorEnabled ? "Enabled" : "Disabled"}
            </motion.span>
            <motion.button
              type="button"
              onClick={handle2FA}
              className={`rounded-lg border px-4 py-2 text-sm font-semibold ${
                security.twoFactorEnabled
                  ? "border-[rgba(255,68,68,0.5)] bg-[rgba(255,68,68,0.1)] text-[#ff4444]"
                  : "border-[rgba(57,255,20,0.5)] bg-[rgba(57,255,20,0.1)] text-[#39ff14]"
              }`}
              whileHover={{ boxShadow: "0 0 20px rgba(57,255,20,0.3)" }}
              whileTap={{ scale: 0.95 }}
            >
              {security.twoFactorEnabled ? "Disable" : "Enable"}
            </motion.button>
          </div>
        </div>
      </div>
    </div>
  );
}
