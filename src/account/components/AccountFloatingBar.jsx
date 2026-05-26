import { motion, AnimatePresence } from "framer-motion";

export default function AccountFloatingBar({
  visible,
  onSave,
  onDiscard,
  saving = false,
}) {
  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 40 }}
          className="fixed bottom-6 left-1/2 z-40 flex -translate-x-1/2 items-center gap-3 rounded-2xl border border-[rgba(0,191,255,0.35)] bg-[rgba(5,8,22,0.95)] px-5 py-3 shadow-[0_0_40px_rgba(0,191,255,0.25)] backdrop-blur-xl"
        >
          <span className="text-xs text-[#fbbf24]">Unsaved changes</span>
          <motion.button
            type="button"
            onClick={onSave}
            disabled={saving}
            className="rounded-xl bg-gradient-to-r from-[#00bfff] to-[#0099dd] px-4 py-2 text-sm font-semibold text-[#050816] disabled:opacity-50"
            whileTap={{ scale: 0.97 }}
          >
            {saving ? "Saving…" : "Save Changes"}
          </motion.button>
          <motion.button
            type="button"
            onClick={onDiscard}
            disabled={saving}
            className="rounded-xl border border-[rgba(0,170,255,0.35)] px-4 py-2 text-sm text-[#7de3ff]"
            whileTap={{ scale: 0.97 }}
          >
            Discard
          </motion.button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
