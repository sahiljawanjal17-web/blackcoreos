import { motion } from "framer-motion";
import { useState } from "react";
import {
  appendDangerLog,
  clearCacheOnly,
  getBackupStats,
  getDangerLogs,
  scheduleDataWipe,
  cancelPendingWipe,
} from "../../engines/dangerZoneEngine";
import { useNotificationStore } from "../../stores/useNotificationStore";
import { useSettingsStore } from "../../stores/useSettingsStore";
import SecurityDangerModal from "../SecurityDangerModal";

export default function DangerZonePanel() {
  const push = useNotificationStore((s) => s.push);
  const { resetAll, clearAllBackups, wipeAllData, deleteAccount } = useSettingsStore();
  const [modal, setModal] = useState(null);
  const [pendingWipe, setPendingWipe] = useState(null);

  const backups = getBackupStats();
  const logs = getDangerLogs().slice(0, 5);

  const actions = [
    {
      id: "cache",
      label: "Clear Cache",
      desc: "Temporary previews & render cache only",
      word: "CLEAR",
      password: false,
      cooldown: 0,
      run: () => {
        const n = clearCacheOnly();
        push({ type: "success", title: "Cache", message: `Cleared ${n} cache entries` });
      },
    },
    {
      id: "backups",
      label: "Remove All Backups",
      desc: `${backups.count} restore points`,
      word: "REMOVE",
      password: true,
      cooldown: 3,
      run: () => {
        clearAllBackups();
        appendDangerLog("remove_backups", { count: backups.count });
        push({ type: "backup", title: "Backups", message: "All restore points removed" });
      },
    },
    {
      id: "settings",
      label: "Reset All Settings",
      desc: "UI, appearance & workspace prefs — not projects",
      word: "RESET",
      password: true,
      cooldown: 5,
      run: () => {
        resetAll();
        appendDangerLog("reset_settings", {});
        push({ type: "success", title: "Settings", message: "Settings restored to defaults" });
      },
    },
    {
      id: "data",
      label: "Delete All Data",
      desc: "10 second grace period — projects & storage",
      word: "DELETE WORKSPACE",
      password: true,
      cooldown: 8,
      run: () => {
        const { cancel } = scheduleDataWipe(() => {
          wipeAllData();
          push({ type: "error", title: "Data", message: "All local data wiped" });
          setPendingWipe(null);
        }, 10_000);
        setPendingWipe(cancel);
        push({ type: "security", title: "Scheduled", message: "Deletion in 10s — cancel in action log" });
      },
    },
    {
      id: "account",
      label: "Delete Account",
      desc: "Clears identity, sessions & local account data",
      word: "DELETE",
      password: true,
      cooldown: 10,
      run: () => {
        deleteAccount();
        appendDangerLog("delete_account", {});
        push({ type: "security", title: "Account", message: "Local account removed" });
      },
    },
  ];

  const active = actions.find((a) => a.id === modal);

  return (
    <>
      <p className="mb-4 text-sm text-[#ff3b5c]/80">
        Destructive actions require verification. Critical data uses cooldown and typed confirmation.
      </p>

      {pendingWipe && (
        <div className="mb-4 flex items-center justify-between rounded-xl border border-[rgba(255,59,92,0.4)] p-3">
          <span className="text-xs text-[#fbbf24]">Data wipe scheduled…</span>
          <button
            type="button"
            className="text-xs text-[#7de3ff]"
            onClick={() => {
              pendingWipe();
              cancelPendingWipe();
              setPendingWipe(null);
              push({ type: "success", title: "Cancelled", message: "Data wipe cancelled" });
            }}
          >
            Cancel wipe
          </button>
        </div>
      )}

      {actions.map(({ id, label, desc }) => (
        <motion.button
          key={id}
          type="button"
          onClick={() => setModal(id)}
          className="mb-3 w-full rounded-xl border border-[rgba(255,59,92,0.5)] px-4 py-3.5 text-left hover:bg-[rgba(255,59,92,0.12)]"
          whileHover={{ scale: 1.01 }}
          whileTap={{ scale: 0.98 }}
        >
          <span className="block text-sm font-medium text-[#ff3b5c]">{label}</span>
          <span className="text-xs text-[#6d8fa8]">{desc}</span>
        </motion.button>
      ))}

      <div className="mt-6 rounded-xl border border-[rgba(255,59,92,0.2)] p-4">
        <h4 className="text-xs font-bold uppercase tracking-wider text-[#ff3b5c]">Action Log</h4>
        {logs.length === 0 ? (
          <p className="mt-2 text-xs text-[#6d8fa8]">No destructive actions yet</p>
        ) : (
          logs.map((log) => (
            <p key={log.id} className="mt-2 text-xs text-[#8ba4b8]">
              {log.action} — {new Date(log.at).toLocaleString()}
            </p>
          ))
        )}
      </div>

      <SecurityDangerModal
        open={!!active}
        title={active?.label ?? ""}
        message={active?.desc ?? ""}
        confirmWord={active?.word}
        requirePassword={active?.password}
        cooldownSec={active?.cooldown ?? 0}
        onConfirm={() => active?.run()}
        onClose={() => setModal(null)}
      />
    </>
  );
}
