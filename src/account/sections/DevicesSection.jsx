import { motion, AnimatePresence } from "framer-motion";
import { useEffect } from "react";
import { HiOutlineDevicePhoneMobile } from "react-icons/hi2";
import { useAccountStore } from "../../stores/useAccountStore";
import { useNotificationStore } from "../../stores/useNotificationStore";

export default function DevicesSection() {
  const sessions = useAccountStore((s) => s.sessions);
  const ensureCurrentSession = useAccountStore((s) => s.ensureCurrentSession);
  const revokeSession = useAccountStore((s) => s.revokeSession);
  const pushToast = useNotificationStore((s) => s.push);

  useEffect(() => {
    ensureCurrentSession();
  }, [ensureCurrentSession]);

  const others = sessions.filter((s) => !s.current);

  const handleRevoke = (id) => {
    revokeSession(id);
    pushToast({ type: "success", title: "Sessions", message: "Session revoked" });
  };

  return (
    <div className="space-y-6">
      <div className="glass-panel rounded-2xl border border-[rgba(0,191,255,0.35)] bg-[rgba(5,8,22,0.6)] p-6 shadow-[0_0_40px_rgba(0,191,255,0.15)]">
        <h2 className="mb-4 text-lg font-bold text-[#00bfff]">Devices & Sessions</h2>
        <div className="space-y-3">
          <AnimatePresence>
            {sessions.map((item) => (
              <motion.div
                key={item.id}
                layout
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="flex items-center justify-between rounded-xl border border-[rgba(0,191,255,0.25)] bg-[rgba(5,8,22,0.5)] p-4"
              >
                <div className="flex items-center gap-3">
                  <HiOutlineDevicePhoneMobile className="h-5 w-5 text-[#00bfff]" />
                  <div>
                    <p className="text-sm font-medium text-white">
                      {item.deviceName || `${item.os} — ${item.browser}`}
                    </p>
                    <p className="text-xs text-[#6d8fa8]">{item.location}</p>
                    <p className="text-xs text-[#5a8aaa]">
                      Last active: {new Date(item.lastActive).toLocaleString()}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {item.current ? (
                    <span className="rounded-full border border-[rgba(57,255,20,0.5)] bg-[rgba(57,255,20,0.1)] px-2 py-0.5 text-xs text-[#39ff14]">
                      Current Session
                    </span>
                  ) : (
                    <motion.button
                      type="button"
                      onClick={() => handleRevoke(item.id)}
                      className="rounded-lg border border-[rgba(255,68,68,0.5)] bg-[rgba(255,68,68,0.1)] px-3 py-1 text-xs font-semibold text-[#ff4444]"
                      whileHover={{ boxShadow: "0 0 15px rgba(255,68,68,0.3)" }}
                      whileTap={{ scale: 0.95 }}
                    >
                      Revoke
                    </motion.button>
                  )}
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
          {others.length === 0 && (
            <p className="rounded-xl border border-dashed border-[rgba(0,191,255,0.2)] py-8 text-center text-sm text-[#6d8fa8]">
              No other active sessions
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
