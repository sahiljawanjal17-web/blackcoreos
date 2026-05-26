import { motion } from "framer-motion";

export default function AccountActionBar({
  onSave,
  onReset,
  saving = false,
  dirty = false,
  sticky = false,
  saveLabel = "Save Changes",
  resetLabel = "Reset Changes",
}) {
  return (
    <motion.div
      className={`flex flex-wrap items-center gap-3 border-t border-[rgba(0,170,255,0.12)] pt-6 ${
        sticky
          ? "sticky bottom-0 z-10 -mx-2 mt-6 rounded-2xl border border-[rgba(0,191,255,0.2)] bg-[rgba(5,8,22,0.92)] px-4 py-4 backdrop-blur-xl shadow-[0_0_30px_rgba(0,191,255,0.12)]"
          : ""
      }`}
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <motion.button
        type="button"
        onClick={onSave}
        disabled={saving || !dirty}
        className="rounded-xl bg-gradient-to-r from-[#00bfff] to-[#0099dd] px-5 py-2.5 text-sm font-semibold text-[#050816] shadow-[0_0_20px_rgba(0,191,255,0.35)] disabled:opacity-40"
        whileHover={dirty ? { scale: 1.03 } : {}}
        whileTap={dirty ? { scale: 0.97 } : {}}
      >
        {saving ? "Saving…" : saveLabel}
      </motion.button>
      <motion.button
        type="button"
        onClick={onReset}
        disabled={!dirty || saving}
        className="rounded-xl border border-[rgba(0,170,255,0.35)] px-5 py-2.5 text-sm text-[#7de3ff] hover:bg-[rgba(0,191,255,0.08)] disabled:opacity-40"
        whileTap={{ scale: 0.97 }}
      >
        {resetLabel}
      </motion.button>
      {dirty && (
        <span className="text-xs text-[#fbbf24] animate-pulse">Unsaved changes</span>
      )}
    </motion.div>
  );
}
