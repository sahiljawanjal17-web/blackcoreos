import { motion } from "framer-motion";

/** Kept for future OAuth — hidden from Account Center nav until OAuth is ready. */
export default function ConnectedAccountsSection() {
  return (
    <div className="space-y-6">
      <div className="glass-panel rounded-2xl border border-[rgba(0,191,255,0.35)] bg-[rgba(5,8,22,0.6)] p-6 shadow-[0_0_40px_rgba(0,191,255,0.15)]">
        <h2 className="mb-4 text-lg font-bold text-[#00bfff]">Connected Accounts</h2>
        <div className="space-y-3">
          {[
            { provider: "GitHub", status: "Not Connected", icon: "🐙" },
            { provider: "Google", status: "Not Connected", icon: "🔷" },
            { provider: "Twitter", status: "Not Connected", icon: "🐦" },
          ].map((item, index) => (
            <div
              key={index}
              className="flex items-center justify-between rounded-xl border border-[rgba(0,191,255,0.25)] bg-[rgba(5,8,22,0.5)] p-4"
            >
              <div className="flex items-center gap-3">
                <span className="text-2xl">{item.icon}</span>
                <div>
                  <p className="text-sm font-medium text-white">{item.provider}</p>
                  <p className="text-xs text-[#6d8fa8]">{item.status}</p>
                </div>
              </div>
              <motion.button
                type="button"
                disabled
                className="cursor-not-allowed rounded-lg border border-[rgba(0,191,255,0.25)] px-3 py-1 text-xs font-semibold text-[#6d8fa8] opacity-60"
              >
                Coming Soon
              </motion.button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
