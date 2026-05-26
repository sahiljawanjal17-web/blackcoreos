import { motion } from "framer-motion";
import { useState } from "react";
import { HiOutlineLockClosed } from "react-icons/hi2";
import {
  isSessionAuthenticated,
  needsWorkspacePrivacyUnlock,
} from "../../engines/bootSecurityEngine";
import { recordFailedAuth, recordSuccessfulAuth } from "../../engines/securityArchitecture";
import { applyPrivacyArchitecture } from "../../engines/privacyArchitecture";
import { useSecuritySessionStore } from "../../stores/useSecuritySessionStore";
import { useSettingsStore } from "../../stores/useSettingsStore";

export default function WorkspacePrivacyGate({ children }) {
  const settings = useSettingsStore((s) => s.settings);
  const [localUnlocked, setLocalUnlocked] = useState(
    () => isSessionAuthenticated() || !needsWorkspacePrivacyUnlock(settings)
  );
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const locked = needsWorkspacePrivacyUnlock(settings) && !localUnlocked;

  if (!locked) {
    return <div className="workspace-sensitive">{children}</div>;
  }

  const handleUnlock = async () => {
    setError("");
    const ok = await useSecuritySessionStore.getState().unlock("workspace", password);
    if (ok) {
      sessionStorage.setItem("security_authenticated", "true");
      useSecuritySessionStore.getState().unlockGlobal();
      recordSuccessfulAuth("workspace");
      applyPrivacyArchitecture(settings);
      setLocalUnlocked(true);
      return;
    }
    recordFailedAuth("workspace");
    setError("Incorrect password");
  };

  return (
    <div className="relative">
      <div className="workspace-sensitive pointer-events-none select-none opacity-40 blur-md">{children}</div>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="absolute inset-0 z-20 flex items-center justify-center p-6"
      >
        <div className="glass-panel max-w-md rounded-2xl p-8 text-center">
          <HiOutlineLockClosed className="mx-auto mb-4 text-5xl text-[#00bfff]" />
          <h2 className="mb-2 text-lg font-bold text-white">Private Workspace</h2>
          <p className="mb-4 text-sm text-[#8ba4b8]">Authenticate to view workspace contents</p>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleUnlock()}
            placeholder="Master password"
            className="mb-2 w-full rounded-xl border border-[rgba(0,191,255,0.35)] bg-[rgba(5,10,25,0.9)] px-4 py-3 text-sm outline-none"
          />
          {error && <p className="mb-2 text-xs text-[#ff3b5c]">{error}</p>}
          <button
            type="button"
            onClick={handleUnlock}
            className="w-full rounded-xl bg-gradient-to-r from-[#00bfff] to-[#7de3ff] py-3 text-sm font-semibold text-[#050816]"
          >
            Unlock Workspace
          </button>
        </div>
      </motion.div>
    </div>
  );
}
