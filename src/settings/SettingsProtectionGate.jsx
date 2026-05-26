import { motion } from "framer-motion";
import { useState } from "react";
import { HiFingerPrint, HiOutlineLockClosed } from "react-icons/hi2";
import { getResolvedAuthChain } from "../engines/securityPolicy";
import { getLockoutRemainingMs, isLockedOut } from "../engines/securityArchitecture";
import { useSecurityStore } from "../stores/useSecurityStore";
import { useSecuritySessionStore } from "../stores/useSecuritySessionStore";
import { useSettingsStore } from "../stores/useSettingsStore";
import { useNotificationStore } from "../stores/useNotificationStore";

export default function SettingsProtectionGate({ sectionId, sectionLabel }) {
  const settings = useSettingsStore((s) => s.settings);
  const unlock = useSecuritySessionStore((s) => s.unlock);
  const failedAttempts = useSecurityStore((s) => s.failedAttempts);
  const fingerprintEnabled = useSecurityStore((s) => s.fingerprintEnabled);
  const push = useNotificationStore((s) => s.push);
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const authChain = getResolvedAuthChain(settings);
  const showFingerprint = authChain.includes("fingerprint") && fingerprintEnabled;

  if (isLockedOut()) {
    return (
      <div className="rounded-xl border border-[rgba(255,59,92,0.4)] p-6 text-center text-sm text-[#ff3b5c]">
        Temporarily locked — wait {Math.ceil(getLockoutRemainingMs() / 1000)}s
      </div>
    );
  }

  const tryUnlock = async (biometric = false) => {
    setLoading(true);
    setError("");
    const ok = await unlock(sectionId, biometric ? "biometric-auth" : password);
    setLoading(false);
    if (ok) {
      push({
        type: "security",
        title: "Unlocked",
        message: `${sectionLabel} access granted`,
      });
    } else {
      setError("Incorrect password");
      push({
        type: "error",
        title: "Access Denied",
        message: `Failed attempt (${failedAttempts + 1})`,
      });
    }
  };

  return (
    <motion.div
      className="flex min-h-[320px] items-center justify-center rounded-2xl border border-[rgba(57,255,20,0.25)] bg-[rgba(5,8,22,0.6)] backdrop-blur-md"
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
    >
      <div className="mx-4 max-w-sm text-center">
        <HiOutlineLockClosed className="mx-auto mb-3 text-4xl text-[#39ff14]" />
        <h3 className="text-lg font-semibold text-white">Protected: {sectionLabel}</h3>
        <p className="mt-2 text-sm text-[#8ba4b8]">
          Enter your master password to continue
        </p>
        {authChain.length > 0 && (
          <p className="mt-1 text-[10px] uppercase tracking-wider text-[#6d8fa8]">
            {authChain.join(" → ")}
          </p>
        )}
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && !loading && tryUnlock(false)}
          placeholder="Master password"
          disabled={loading}
          autoFocus
          className="mt-4 w-full rounded-xl border border-[rgba(57,255,20,0.35)] bg-[rgba(5,10,25,0.95)] px-4 py-3 text-sm outline-none focus:border-[#39ff14] focus:shadow-[0_0_16px_rgba(57,255,20,0.2)]"
        />
        {error && <p className="mt-2 text-xs text-[#ff3b5c]">{error}</p>}
        {failedAttempts > 0 && (
          <p className="mt-1 text-xs text-[#fbbf24]">Failed attempts: {failedAttempts}</p>
        )}
        <div className="mt-4 flex justify-center gap-2">
          <motion.button
            type="button"
            disabled={loading}
            onClick={() => tryUnlock(false)}
            className="flex-1 rounded-xl border border-[rgba(57,255,20,0.5)] bg-[rgba(57,255,20,0.12)] py-2.5 text-sm font-medium text-[#39ff14] disabled:opacity-50"
            whileTap={{ scale: 0.98 }}
          >
            {loading ? "Verifying…" : "Unlock"}
          </motion.button>
          {showFingerprint && (
            <motion.button
              type="button"
              disabled={loading}
              onClick={() => tryUnlock(true)}
              className="rounded-xl border border-[rgba(0,191,255,0.35)] px-4 py-2.5"
              title="Fingerprint unlock"
            >
              <HiFingerPrint className="text-xl text-[#00bfff]" />
            </motion.button>
          )}
        </div>
      </div>
    </motion.div>
  );
}
