import { motion } from "framer-motion";
import { HiOutlineArrowLeft, HiOutlineShieldCheck, HiOutlineDevicePhoneMobile, HiOutlineLockClosed, HiFingerPrint, HiOutlineFaceSmile, HiOutlineKey, HiOutlineChartBar, HiOutlineExclamationTriangle, HiOutlineClock, HiOutlineCheckCircle, HiOutlineXCircle } from "react-icons/hi2";
import { useAuthStore } from "../stores/useAuthStore";
import { useSettingsStore } from "../stores/useSettingsStore";
import { useSecurityStore } from "../stores/useSecurityStore";

export default function SecurityCenterPage({ onBack }) {
  const security = useSettingsStore((s) => s.settings?.security);
  const { sessions, securityLogs } = useAuthStore();
  const { 
    passwordEnabled, 
    fingerprintEnabled, 
    faceLockEnabled, 
    failedAttempts, 
    recentActivity,
    trustedDevices,
    sessionTimeout,
    autoLock
  } = useSecurityStore();

  const securityStatus = [
    { label: "Password Lock", value: passwordEnabled ? "Active" : "Disabled", ok: passwordEnabled, icon: HiOutlineKey },
    { label: "Fingerprint Lock", value: fingerprintEnabled ? "Active" : "Disabled", ok: fingerprintEnabled, icon: HiFingerPrint },
    { label: "Face Lock", value: faceLockEnabled ? "Active" : "Disabled", ok: faceLockEnabled, icon: HiOutlineFaceSmile },
    { label: "Encryption", value: security.encryption, ok: true, icon: HiOutlineLockClosed },
    { label: "Session Timeout", value: sessionTimeout, ok: true, icon: HiOutlineClock },
    { label: "Auto-Lock", value: autoLock ? "Enabled" : "Disabled", ok: autoLock, icon: HiOutlineLockClosed },
  ];

  const quickActions = [
    { label: "Lock All Protected Sections", icon: HiOutlineLockClosed, color: "#ff3b5c" },
    { label: "Emergency Secure Mode", icon: HiOutlineShieldCheck, color: "#39ff14" },
    { label: "Disable All Sessions", icon: HiOutlineXCircle, color: "#fbbf24" },
    { label: "Reset Authentication", icon: HiOutlineKey, color: "#00d4ff" },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="pb-16"
    >
      <button type="button" onClick={onBack} className="mb-6 flex items-center gap-2 text-sm text-[#7de3ff]">
        <HiOutlineArrowLeft /> Back
      </button>

      <div className="mb-8 flex items-center gap-4">
        <motion.div
          className="flex h-16 w-16 items-center justify-center rounded-2xl border border-[rgba(57,255,20,0.4)] bg-[rgba(57,255,20,0.08)] shadow-[0_0_30px_rgba(57,255,20,0.3)]"
          animate={{
            boxShadow: [
              "0 0 30px rgba(57,255,20,0.3)",
              "0 0 50px rgba(57,255,20,0.5)",
              "0 0 30px rgba(57,255,20,0.3)"
            ]
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
            ease: "easeInOut"
          }}
        >
          <HiOutlineShieldCheck className="text-4xl text-[#39ff14]" />
        </motion.div>
        <div>
          <motion.h1
            className="text-3xl font-bold text-white"
            animate={{
              textShadow: [
                "0 0 20px rgba(57,255,20,0.5)",
                "0 0 40px rgba(57,255,20,0.8)",
                "0 0 20px rgba(57,255,20,0.5)"
              ]
            }}
            transition={{
              duration: 2,
              repeat: Infinity,
              ease: "easeInOut"
            }}
          >
            Security Center
          </motion.h1>
          <p className="text-sm text-[#8ba4b8]">Mission Control for futuristic AI security system</p>
        </div>
      </div>

      {/* LIVE SECURITY STATUS */}
      <section className="mb-8 glass-panel rounded-2xl border border-[rgba(57,255,20,0.2)] p-6">
        <h2 className="mb-4 flex items-center gap-2 text-lg font-semibold text-[#39ff14]">
          <HiOutlineChartBar />
          LIVE SECURITY STATUS
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {securityStatus.map((item) => (
            <motion.div
              key={item.label}
              className="neon-card rounded-xl border p-4 backdrop-blur-sm"
              style={{
                borderColor: item.ok ? "rgba(57,255,20,0.3)" : "rgba(251,191,36,0.3)",
                background: item.ok ? "rgba(57,255,20,0.05)" : "rgba(251,191,36,0.05)",
                boxShadow: item.ok ? "0 0 20px rgba(57,255,20,0.15)" : "0 0 20px rgba(251,191,36,0.15)"
              }}
              whileHover={{ scale: 1.02 }}
              transition={{ duration: 0.2 }}
            >
              <div className="flex items-center gap-2 mb-2">
                <item.icon className={item.ok ? "text-[#39ff14]" : "text-[#fbbf24]"} />
                <p className="text-xs text-[#6d8fa8]">{item.label}</p>
              </div>
              <p className={`font-semibold ${item.ok ? "text-[#39ff14]" : "text-[#fbbf24]"}`}>
                {item.value}
              </p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* DEVICE MANAGEMENT */}
      <section className="mb-8 glass-panel rounded-2xl border border-[rgba(0,170,255,0.15)] p-6">
        <h2 className="mb-4 flex items-center gap-2 text-lg font-semibold text-[#00d4ff]">
          <HiOutlineDevicePhoneMobile />
          DEVICE MANAGEMENT
        </h2>
        <div className="space-y-3">
          {sessions.map((s) => (
            <motion.div
              key={s.id}
              className="flex items-center justify-between rounded-xl border border-[rgba(0,170,255,0.15)] bg-[rgba(0,170,255,0.03)] px-4 py-3"
              whileHover={{ scale: 1.01, background: "rgba(0,170,255,0.08)" }}
              transition={{ duration: 0.2 }}
            >
              <div className="flex items-center gap-3">
                <HiOutlineDevicePhoneMobile className="text-[#00d4ff]" />
                <div>
                  <p className="text-sm font-medium text-white">{s.device}</p>
                  <p className="text-xs text-[#6d8fa8]">{s.ip || "Unknown IP"}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {s.current && (
                  <span className="flex items-center gap-1 rounded-full bg-[rgba(57,255,20,0.15)] px-3 py-1 text-xs font-semibold text-[#39ff14]">
                    <HiOutlineCheckCircle size={14} />
                    Current
                  </span>
                )}
              </div>
            </motion.div>
          ))}
          {trustedDevices.map((device) => (
            <motion.div
              key={device.id}
              className="flex items-center justify-between rounded-xl border border-[rgba(0,170,255,0.15)] bg-[rgba(0,170,255,0.03)] px-4 py-3"
              whileHover={{ scale: 1.01, background: "rgba(0,170,255,0.08)" }}
              transition={{ duration: 0.2 }}
            >
              <div className="flex items-center gap-3">
                <HiOutlineDevicePhoneMobile className="text-[#00d4ff]" />
                <div>
                  <p className="text-sm font-medium text-white">{device.name}</p>
                  <p className="text-xs text-[#6d8fa8]">{device.lastUsed}</p>
                </div>
              </div>
              <span className="rounded-full bg-[rgba(57,255,20,0.15)] px-3 py-1 text-xs font-semibold text-[#39ff14]">
                Trusted
              </span>
            </motion.div>
          ))}
        </div>
      </section>

      {/* SECURITY ANALYTICS */}
      <section className="mb-8 glass-panel rounded-2xl border border-[rgba(0,170,255,0.15)] p-6">
        <h2 className="mb-4 flex items-center gap-2 text-lg font-semibold text-[#00d4ff]">
          <HiOutlineChartBar />
          SECURITY ANALYTICS
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <motion.div
            className="rounded-xl border border-[rgba(255,59,92,0.3)] bg-[rgba(255,59,92,0.05)] p-4"
            whileHover={{ scale: 1.05 }}
            transition={{ duration: 0.2 }}
          >
            <div className="flex items-center gap-2 mb-2">
              <HiOutlineXCircle className="text-[#ff3b5c]" />
              <p className="text-xs text-[#6d8fa8]">Failed Attempts</p>
            </div>
            <p className="text-2xl font-bold text-[#ff3b5c]">{failedAttempts}</p>
          </motion.div>
          <motion.div
            className="rounded-xl border border-[rgba(57,255,20,0.3)] bg-[rgba(57,255,20,0.05)] p-4"
            whileHover={{ scale: 1.05 }}
            transition={{ duration: 0.2 }}
          >
            <div className="flex items-center gap-2 mb-2">
              <HiOutlineCheckCircle className="text-[#39ff14]" />
              <p className="text-xs text-[#6d8fa8]">Successful Logins</p>
            </div>
            <p className="text-2xl font-bold text-[#39ff14]">{recentActivity.filter(a => a.type === "success").length}</p>
          </motion.div>
          <motion.div
            className="rounded-xl border border-[rgba(0,212,255,0.3)] bg-[rgba(0,212,255,0.05)] p-4"
            whileHover={{ scale: 1.05 }}
            transition={{ duration: 0.2 }}
          >
            <div className="flex items-center gap-2 mb-2">
              <HiOutlineClock className="text-[#00d4ff]" />
              <p className="text-xs text-[#6d8fa8]">Recent Activity</p>
            </div>
            <p className="text-2xl font-bold text-[#00d4ff]">{recentActivity.length}</p>
          </motion.div>
          <motion.div
            className="rounded-xl border border-[rgba(57,255,20,0.3)] bg-[rgba(57,255,20,0.05)] p-4"
            whileHover={{ scale: 1.05 }}
            transition={{ duration: 0.2 }}
          >
            <div className="flex items-center gap-2 mb-2">
              <HiOutlineShieldCheck className="text-[#39ff14]" />
              <p className="text-xs text-[#6d8fa8]">Protection Status</p>
            </div>
            <p className="text-2xl font-bold text-[#39ff14]">Active</p>
          </motion.div>
        </div>

        {/* Recent Activity Log */}
        <div className="mt-6">
          <h3 className="mb-3 text-sm font-semibold text-[#8ba4b8]">RECENT ACTIVITY LOG</h3>
          <div className="space-y-2 max-h-48 overflow-y-auto">
            {recentActivity.slice(0, 10).map((activity, i) => (
              <motion.div
                key={i}
                className="flex items-center justify-between rounded-lg border border-[rgba(0,170,255,0.1)] bg-[rgba(0,170,255,0.02)] px-3 py-2 text-sm"
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.05 }}
              >
                <div className="flex items-center gap-2">
                  {activity.type === "success" ? (
                    <HiOutlineCheckCircle className="text-[#39ff14]" />
                  ) : (
                    <HiOutlineXCircle className="text-[#ff3b5c]" />
                  )}
                  <span className="text-[#8ba4b8]">{activity.type === "success" ? "Success" : "Failed"} — {activity.method}</span>
                </div>
                <span className="text-xs text-[#6d8fa8]">
                  {new Date(activity.timestamp).toLocaleString()}
                </span>
              </motion.div>
            ))}
            {recentActivity.length === 0 && (
              <p className="text-sm text-[#6d8fa8] text-center py-4">No recent activity</p>
            )}
          </div>
        </div>
      </section>

      {/* QUICK ACTIONS */}
      <section className="glass-panel rounded-2xl border border-[rgba(0,170,255,0.15)] p-6">
        <h2 className="mb-4 flex items-center gap-2 text-lg font-semibold text-[#00d4ff]">
          <HiOutlineShieldCheck />
          QUICK ACTIONS
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {quickActions.map((action) => (
            <motion.button
              key={action.label}
              type="button"
              className="flex flex-col items-center gap-3 rounded-xl border p-4 transition-all"
              style={{
                borderColor: `${action.color}40`,
                background: `${action.color}08`,
                boxShadow: `0 0 20px ${action.color}15`
              }}
              whileHover={{
                scale: 1.05,
                background: `${action.color}15`,
                boxShadow: `0 0 30px ${action.color}25`
              }}
              whileTap={{ scale: 0.95 }}
            >
              <action.icon size={28} style={{ color: action.color }} />
              <span className="text-xs font-semibold text-center text-white">{action.label}</span>
            </motion.button>
          ))}
        </div>
      </section>
    </motion.div>
  );
}
