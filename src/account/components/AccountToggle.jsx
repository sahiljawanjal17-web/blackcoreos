import { motion } from "framer-motion";

export default function AccountToggle({ enabled, onChange, disabled = false }) {
  return (
    <motion.button
      type="button"
      role="switch"
      aria-checked={enabled}
      disabled={disabled}
      onClick={() => !disabled && onChange(!enabled)}
      className={`relative h-6 w-11 rounded-full p-1 transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${
        enabled ? "bg-[rgba(0,191,255,0.45)]" : "bg-[rgba(0,191,255,0.2)]"
      }`}
      whileTap={{ scale: disabled ? 1 : 0.95 }}
    >
      <motion.div
        layout
        className={`h-4 w-4 rounded-full shadow-[0_0_8px_rgba(0,191,255,0.4)] ${
          enabled ? "bg-[#00bfff]" : "bg-[#6d8fa8]"
        }`}
        animate={{ x: enabled ? 20 : 0 }}
        transition={{ type: "spring", stiffness: 500, damping: 30 }}
      />
    </motion.button>
  );
}
