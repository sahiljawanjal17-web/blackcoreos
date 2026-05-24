import { AnimatePresence, motion } from "framer-motion";
import { useCallback, useEffect, useState } from "react";

export default function ConfirmDangerModal({ open, title, message, onConfirm, onClose }) {
  const [step, setStep] = useState(0);
  const [typed, setTyped] = useState("");

  const handleClose = useCallback(() => {
    setStep(0);
    setTyped("");
    onClose();
  }, [onClose]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === "Escape" && handleClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, handleClose]);

  const confirmWord = "DELETE";

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[200] flex items-center justify-center p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={handleClose}
        >
          <div className="absolute inset-0 bg-black/70 backdrop-blur-md" />
          <motion.div
            role="alertdialog"
            className="relative w-full max-w-md rounded-2xl border border-[rgba(255,59,92,0.5)] bg-[rgba(12,8,18,0.95)] p-6 shadow-[0_0_40px_rgba(255,59,92,0.3)]"
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-lg font-bold text-[#ff3b5c]">{title}</h3>
            <p className="mt-2 text-sm text-[#8ba4b8]">{message}</p>
            {step === 1 && (
              <input
                value={typed}
                onChange={(e) => setTyped(e.target.value)}
                placeholder={`Type ${confirmWord} to confirm`}
                className="mt-4 w-full rounded-xl border border-[rgba(255,59,92,0.4)] bg-[rgba(5,10,25,0.9)] px-4 py-3 text-sm outline-none"
              />
            )}
            <div className="mt-6 flex gap-3">
              <button
                type="button"
                onClick={handleClose}
                className="flex-1 rounded-xl border border-[rgba(0,170,255,0.3)] py-2.5 text-sm text-[#7de3ff]"
              >
                Cancel
              </button>
              <motion.button
                type="button"
                onClick={() => {
                  if (step === 0) setStep(1);
                  else if (typed === confirmWord) {
                    onConfirm();
                    handleClose();
                  }
                }}
                className="flex-1 rounded-xl border border-[rgba(255,59,92,0.6)] bg-[rgba(255,59,92,0.15)] py-2.5 text-sm font-semibold text-[#ff3b5c]"
                whileHover={{ boxShadow: "0 0 20px rgba(255,59,92,0.4)" }}
              >
                {step === 0 ? "Continue" : "Confirm"}
              </motion.button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
