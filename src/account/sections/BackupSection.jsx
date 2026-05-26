import { motion } from "framer-motion";
import { useRef, useState } from "react";
import { useAccountStore } from "../../stores/useAccountStore";
import { useNotificationStore } from "../../stores/useNotificationStore";
import { downloadBackupJson } from "../backupUtils";
import AccountToggle from "../components/AccountToggle";

export default function BackupSection() {
  const backupMeta = useAccountStore((s) => s.backupMeta);
  const setBackupAutoEnabled = useAccountStore((s) => s.setBackupAutoEnabled);
  const createManualBackup = useAccountStore((s) => s.createManualBackup);
  const restoreFromBackup = useAccountStore((s) => s.restoreFromBackup);
  const pushToast = useNotificationStore((s) => s.push);
  const fileRef = useRef(null);
  const [status, setStatus] = useState("idle");

  const lastBackupLabel = backupMeta.lastBackupAt
    ? new Date(backupMeta.lastBackupAt).toLocaleString()
    : "Never";

  const handleBackup = async () => {
    setStatus("backing-up");
    await new Promise((r) => setTimeout(r, 600));
    const payload = createManualBackup();
    downloadBackupJson(payload);
    setStatus("done");
    pushToast({ type: "success", title: "Backup", message: "Backup created" });
    setTimeout(() => setStatus("idle"), 2000);
  };

  const handleRestore = async (file) => {
    setStatus("restoring");
    try {
      const text = await file.text();
      const data = JSON.parse(text);
      const result = restoreFromBackup(data);
      if (!result.ok) {
        setStatus("error");
        pushToast({ type: "error", title: "Restore", message: result.error });
        return;
      }
      pushToast({ type: "success", title: "Restore", message: "Restore successful" });
      setStatus("idle");
    } catch {
      setStatus("error");
      pushToast({ type: "error", title: "Restore", message: "Invalid backup file" });
    }
  };

  return (
    <div className="space-y-6">
      <div className="glass-panel rounded-2xl border border-[rgba(0,191,255,0.35)] bg-[rgba(5,8,22,0.6)] p-6 shadow-[0_0_40px_rgba(0,191,255,0.15)]">
        <h2 className="mb-4 text-lg font-bold text-[#00bfff]">Backup & Recovery</h2>
        <div className="space-y-4">
          <div className="rounded-xl border border-[rgba(0,191,255,0.25)] bg-[rgba(5,8,22,0.5)] p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-white">Auto Backup</p>
                <p className="text-xs text-[#6d8fa8]">Last backup: {lastBackupLabel}</p>
              </div>
              <div className="flex items-center gap-3">
                <span
                  className={`rounded-full border px-2 py-0.5 text-xs ${
                    backupMeta.autoBackupEnabled
                      ? "border-[rgba(57,255,20,0.5)] bg-[rgba(57,255,20,0.1)] text-[#39ff14]"
                      : "border-[rgba(109,143,168,0.5)] text-[#6d8fa8]"
                  }`}
                >
                  {backupMeta.autoBackupEnabled ? "Enabled" : "Disabled"}
                </span>
                <AccountToggle
                  enabled={backupMeta.autoBackupEnabled}
                  onChange={setBackupAutoEnabled}
                />
              </div>
            </div>
          </div>
          <motion.button
            type="button"
            onClick={handleBackup}
            disabled={status === "backing-up"}
            className="w-full rounded-xl border border-[rgba(0,191,255,0.35)] bg-[rgba(0,191,255,0.1)] px-4 py-3 text-sm font-semibold text-[#7de3ff] disabled:opacity-50"
            whileHover={{ boxShadow: "0 0 28px rgba(0,191,255,0.35)" }}
            whileTap={{ scale: 0.98 }}
          >
            {status === "backing-up" ? "Creating backup…" : status === "done" ? "Backup created" : "Create Manual Backup"}
          </motion.button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json,.json"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) handleRestore(f);
              e.target.value = "";
            }}
          />
          <motion.button
            type="button"
            onClick={() => fileRef.current?.click()}
            disabled={status === "restoring"}
            className="w-full rounded-xl border border-[rgba(0,191,255,0.35)] bg-[rgba(0,191,255,0.1)] px-4 py-3 text-sm font-semibold text-[#7de3ff] disabled:opacity-50"
            whileHover={{ boxShadow: "0 0 28px rgba(0,191,255,0.35)" }}
            whileTap={{ scale: 0.98 }}
          >
            {status === "restoring" ? "Restoring…" : "Restore from Backup"}
          </motion.button>
        </div>
      </div>
    </div>
  );
}
