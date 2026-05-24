import { AnimatePresence, motion } from "framer-motion";
import { useEffect } from "react";

export default function Modal({ open, title, children, onClose, footer }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[100] flex items-center justify-center p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <div className="absolute inset-0 bg-black/65 backdrop-blur-sm" />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="modal-title"
            className="glass-panel relative w-full max-w-md overflow-hidden rounded-2xl p-6"
            initial={{ opacity: 0, scale: 0.92, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.92, y: 16 }}
            transition={{ type: "spring", stiffness: 400, damping: 28 }}
            onClick={(e) => e.stopPropagation()}
          >
            <h2
              id="modal-title"
              className="mb-4 text-xl font-semibold text-[#7de3ff]"
            >
              {title}
            </h2>
            <div className="mb-5">{children}</div>
            {footer && (
              <div className="flex justify-end gap-3">{footer}</div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function ModalInput({ value, onChange, placeholder, onKeyDown }) {
  return (
    <input
      type="text"
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      onKeyDown={onKeyDown}
      className="w-full rounded-xl border border-[rgba(0,170,255,0.25)] bg-[rgba(5,10,25,0.9)] px-4 py-3 text-[#e8f4ff] outline-none transition-shadow placeholder:text-[#5a7a90] focus:border-[#00bfff] focus:shadow-[0_0_16px_rgba(0,191,255,0.25)]"
      autoFocus
    />
  );
}

export function PrimaryButton({ children, onClick, className = "" }) {
  return (
    <motion.button
      type="button"
      onClick={onClick}
      className={`rounded-xl bg-gradient-to-r from-[#00bfff] to-[#0099dd] px-5 py-2.5 font-semibold text-[#050816] shadow-[0_0_20px_rgba(0,191,255,0.4)] ${className}`}
      whileHover={{ scale: 1.03 }}
      whileTap={{ scale: 0.97 }}
    >
      {children}
    </motion.button>
  );
}

export function GhostButton({ children, onClick, danger = false }) {
  return (
    <motion.button
      type="button"
      onClick={onClick}
      className={`rounded-xl border px-5 py-2.5 font-medium transition-colors ${
        danger
          ? "border-[rgba(255,59,92,0.5)] text-[#ff3b5c] hover:bg-[rgba(255,59,92,0.1)]"
          : "border-[rgba(0,170,255,0.3)] text-[#7de3ff] hover:bg-[rgba(0,191,255,0.08)]"
      }`}
      whileTap={{ scale: 0.97 }}
    >
      {children}
    </motion.button>
  );
}
