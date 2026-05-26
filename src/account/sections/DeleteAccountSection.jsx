import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";
import { useAccountStore } from "../../stores/useAccountStore";
import { useNotificationStore } from "../../stores/useNotificationStore";

export default function DeleteAccountSection({ onDeleted }) {
  const deleteAllAccountData = useAccountStore((s) => s.deleteAllAccountData);
  const pushToast = useNotificationStore((s) => s.push);
  const [confirmText, setConfirmText] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const canDelete = confirmText === "DELETE";

  const handleDelete = async () => {
    setDeleting(true);
    await new Promise((r) => setTimeout(r, 500));
    deleteAllAccountData();
    setDeleting(false);
    setShowModal(false);
    pushToast({ type: "success", title: "Account", message: "Account data cleared" });
    onDeleted?.();
  };

  return (
    <div className="space-y-6">
      <div className="glass-panel rounded-2xl border border-[rgba(255,68,68,0.35)] bg-[rgba(5,8,22,0.6)] p-6 shadow-[0_0_40px_rgba(255,68,68,0.15)]">
        <h2 className="mb-4 text-lg font-bold text-[#ff4444]">Delete Account</h2>
        <div className="space-y-4">
          <p className="text-sm text-[#6d8fa8]">
            Warning: This action is irreversible. All your data will be permanently deleted.
          </p>
          <div className="space-y-2">
            <label className="text-sm text-[#6d8fa8]">Type &quot;DELETE&quot; to confirm</label>
            <input
              type="text"
              value={confirmText}
              onChange={(e) => setConfirmText(e.target.value)}
              className="w-full rounded-lg border border-[rgba(255,68,68,0.25)] bg-[rgba(5,8,22,0.5)] px-4 py-3 text-sm text-white transition-all focus:border-[rgba(255,68,68,0.5)] focus:shadow-[0_0_20px_rgba(255,68,68,0.2)] focus:outline-none"
            />
          </div>
          <motion.button
            type="button"
            disabled={!canDelete}
            onClick={() => setShowModal(true)}
            className="w-full rounded-xl border border-[rgba(255,68,68,0.5)] bg-[rgba(255,68,68,0.1)] px-4 py-3 text-sm font-semibold text-[#ff4444] disabled:opacity-40"
            whileHover={canDelete ? { boxShadow: "0 0 28px rgba(255,68,68,0.35)" } : {}}
            whileTap={canDelete ? { scale: 0.98 } : {}}
          >
            Delete Account Permanently
          </motion.button>
        </div>
      </div>

      <AnimatePresence>
        {showModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[rgba(0,0,0,0.7)] backdrop-blur-sm"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="mx-4 max-w-md rounded-2xl border border-[rgba(255,68,68,0.5)] bg-[rgba(5,8,22,0.95)] p-6 shadow-[0_0_40px_rgba(255,68,68,0.3)]"
            >
              <h3 className="text-lg font-bold text-[#ff4444]">Confirm Deletion</h3>
              <p className="mt-2 text-sm text-[#8ba4b8]">
                This will erase all account settings, profile data, and backups from this device.
              </p>
              <div className="mt-6 flex gap-3">
                <motion.button
                  type="button"
                  onClick={() => setShowModal(false)}
                  disabled={deleting}
                  className="flex-1 rounded-xl border border-[rgba(0,191,255,0.35)] px-4 py-2 text-sm text-[#7de3ff]"
                  whileTap={{ scale: 0.97 }}
                >
                  Cancel
                </motion.button>
                <motion.button
                  type="button"
                  onClick={handleDelete}
                  disabled={deleting}
                  className="flex-1 rounded-xl border border-[rgba(255,68,68,0.5)] bg-[rgba(255,68,68,0.15)] px-4 py-2 text-sm font-semibold text-[#ff4444] disabled:opacity-50"
                  whileTap={{ scale: 0.97 }}
                >
                  {deleting ? "Deleting…" : "Yes, Delete"}
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
