import { motion } from "framer-motion";
import { useState } from "react";
import { HiFingerPrint, HiOutlineLockClosed } from "react-icons/hi2";
import { useSecuritySessionStore } from "../stores/useSecuritySessionStore";
import { useNotificationStore } from "../stores/useNotificationStore";

export default function SettingsProtectionGate({ sectionId, sectionLabel, onUnlocked }) {
  const unlock = useSecuritySessionStore((s) => s.unlock);
  const failedAttempts = useSecuritySessionStore((s) => s.failedAttempts);
  const push = useNotificationStore((s) => s.push);
  const [password, setPassword] = useState("");
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(false);

  const tryUnlock = async (biometric = false) => {
    setLoading(true);
    const ok = await unlock(sectionId, biometric ? "biometric-auth" : password);
    setLoading(false);
    if (ok) {
      setError(false);
      onUnlocked?.();
      push({
        type: "security",
        title: "Unlocked",
        message: `${sectionLabel} access granted`,
      });
    } else {
      setError(true);
      push({
        type: "security",
        title: "Access Denied",
        message: `Failed attempt (${failedAttempts + 1})`,
      });
    }
  };

  return (
    <motion.div
      className="flex min-h-[280px] items-center justify-center rounded-2xl border border-[rgba(57,255,20,0.25)] bg-[rgba(5,8,22,0.6)] backdrop-blur-md"
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
    >
      <div className="mx-4 max-w-sm text-center">
        <HiOutlineLockClosed className="mx-auto mb-3 text-4xl text-[#39ff14]" />
        <h3 className="text-lg font-semibold text-white">Protected Section</h3>
        <p className="mt-2 text-sm text-[#8ba4b8]">
          Re-authenticate to access {sectionLabel}
        </p>
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && tryUnlock()}
          placeholder="Enter password"
          disabled={loading}
          className="mt-4 w-full rounded-xl border border-[rgba(57,255,20,0.35)] bg-[rgba(5,10,25,0.95)] px-4 py-3 text-sm outline-none focus:border-[#39ff14] focus:shadow-[0_0_16px_rgba(57,255,20,0.2)]"
        />
        {error && (
          <p className="mt-2 text-xs text-[#ff3b5c]">Incorrect password</p>
        )}
        <div className="mt-4 flex justify-center gap-2">
          <motion.button
            type="button"
            disabled={loading}
            onClick={() => tryUnlock(false)}
            className="flex-1 rounded-xl border border-[rgba(57,255,20,0.5)] bg-[rgba(57,255,20,0.12)] py-2.5 text-sm font-medium text-[#39ff14] disabled:opacity-50"
            whileTap={{ scale: 0.98 }}
          >
            {loading ? "Verifying…" : "Verify Password"}
          </motion.button>
          <motion.button
            type="button"
            disabled={loading}
            onClick={() => tryUnlock(true)}
            className="rounded-xl border border-[rgba(0,191,255,0.35)] px-4 py-2.5"
            title="Biometric unlock"
          >
            <HiFingerPrint className="text-xl text-[#00bfff]" />
          </motion.button>
        </div>
      </div>
    </motion.div>
  );
}
