import { AnimatePresence, motion } from "framer-motion";
import { useCallback, useEffect, useState } from "react";
import { verifyPassword } from "../engines/securityEngine";
import { useSettingsStore } from "../stores/useSettingsStore";

export default function SecurityDangerModal({
  open,
  title,
  message,
  confirmWord = "DELETE",
  requirePassword = false,
  cooldownSec = 0,
  onConfirm,
  onClose,
}) {
  const [phase, setPhase] = useState("warn");
  const [typed, setTyped] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [cooldown, setCooldown] = useState(0);

  const hash =
    useSettingsStore.getState().draft?.security?.settingsPasswordHash ||
    useSettingsStore.getState().settings.security.settingsPasswordHash;

  const reset = useCallback(() => {
    setPhase("warn");
    setTyped("");
    setPassword("");
    setError("");
  }, []);

  const handleClose = useCallback(() => {
    reset();
    onClose();
  }, [onClose, reset]);

  useEffect(() => {
    if (!open || cooldown <= 0) return;
    const id = setInterval(() => setCooldown((c) => Math.max(0, c - 1)), 1000);
    return () => clearInterval(id);
  }, [open, cooldown]);

  const handleConfirm = async () => {
    if (requirePassword && hash) {
      const ok = await verifyPassword(password, hash);
      if (!ok) {
        setError("Incorrect password");
        return;
      }
    }
    if (typed !== confirmWord) {
      setError(`Type ${confirmWord} exactly`);
      return;
    }
    onConfirm();
    handleClose();
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[200] flex items-center justify-center p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={handleClose}
        >
          <div className="absolute inset-0 bg-black/75 backdrop-blur-md" />
          <motion.div
            key={open ? "open" : "closed"}
            role="alertdialog"
            className="relative w-full max-w-md rounded-2xl border border-[rgba(255,59,92,0.5)] bg-[rgba(12,8,18,0.97)] p-6 shadow-[0_0_48px_rgba(255,59,92,0.35)]"
            initial={{ scale: 0.92, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.92, opacity: 0 }}
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-lg font-bold text-[#ff3b5c]">{title}</h3>
            <p className="mt-2 text-sm text-[#8ba4b8]">{message}</p>

            {phase === "confirm" && (
              <div className="mt-4 space-y-3">
                {requirePassword && (
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Master password"
                    className="w-full rounded-xl border border-[rgba(255,59,92,0.4)] bg-[rgba(5,10,25,0.9)] px-4 py-3 text-sm outline-none"
                  />
                )}
                <input
                  value={typed}
                  onChange={(e) => setTyped(e.target.value)}
                  placeholder={`Type ${confirmWord}`}
                  className="w-full rounded-xl border border-[rgba(255,59,92,0.4)] bg-[rgba(5,10,25,0.9)] px-4 py-3 text-sm outline-none"
                />
              </div>
            )}

            {cooldown > 0 && phase === "confirm" && (
              <p className="mt-2 text-xs text-[#fbbf24]">Wait {cooldown}s…</p>
            )}
            {error && <p className="mt-2 text-xs text-[#ff3b5c]">{error}</p>}

            <div className="mt-6 flex gap-3">
              <button
                type="button"
                onClick={handleClose}
                className="flex-1 rounded-xl border border-[rgba(0,170,255,0.3)] py-2.5 text-sm text-[#7de3ff]"
              >
                Cancel
              </button>
              <motion.button
                type="button"
                disabled={phase === "confirm" && cooldown > 0}
                onClick={() => {
                  if (phase === "warn") {
                    if (cooldownSec > 0) setCooldown(cooldownSec);
                    setPhase("confirm");
                    setError("");
                  } else {
                    handleConfirm();
                  }
                }}
                className="flex-1 rounded-xl border border-[rgba(255,59,92,0.6)] bg-[rgba(255,59,92,0.15)] py-2.5 text-sm font-semibold text-[#ff3b5c] disabled:opacity-40"
                whileHover={{ boxShadow: "0 0 20px rgba(255,59,92,0.4)" }}
              >
                {phase === "warn" ? "Continue" : "Confirm"}
              </motion.button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
