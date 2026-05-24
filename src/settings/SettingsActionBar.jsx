import { motion } from "framer-motion";

export default function SettingsActionBar({
  onSave,
  onCancel,
  onReset,
  saving = false,
  dirty = false,
}) {
  return (
    <motion.div
      className="mt-8 flex flex-wrap items-center gap-3 border-t border-[rgba(0,170,255,0.12)] pt-6"
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <motion.button
        type="button"
        onClick={onSave}
        disabled={saving}
        className="rounded-xl bg-gradient-to-r from-[#00bfff] to-[#0099dd] px-5 py-2.5 text-sm font-semibold text-[#050816] shadow-[0_0_20px_rgba(0,191,255,0.35)] disabled:opacity-50"
        whileHover={{ scale: 1.03 }}
        whileTap={{ scale: 0.97 }}
      >
        {saving ? "Saving…" : "Save Changes"}
      </motion.button>
      <motion.button
        type="button"
        onClick={onCancel}
        disabled={!dirty}
        className="rounded-xl border border-[rgba(0,170,255,0.35)] px-5 py-2.5 text-sm text-[#7de3ff] hover:bg-[rgba(0,191,255,0.08)] disabled:opacity-40"
        whileTap={{ scale: 0.97 }}
      >
        Cancel
      </motion.button>
      <motion.button
        type="button"
        onClick={onReset}
        className="rounded-xl border border-[rgba(0,170,255,0.25)] px-5 py-2.5 text-sm text-[#8ba4b8] hover:text-[#c8ecff]"
        whileTap={{ scale: 0.97 }}
      >
        Restore Defaults
      </motion.button>
      {dirty && (
        <span className="text-xs text-[#fbbf24]">Unsaved changes</span>
      )}
    </motion.div>
  );
}
