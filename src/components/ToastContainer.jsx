import { AnimatePresence, motion } from "framer-motion";
import { useNotificationStore } from "../stores/useNotificationStore";

const typeStyles = {
  success: "border-[rgba(57,255,20,0.5)] text-[#39ff14]",
  error: "border-[rgba(255,59,92,0.5)] text-[#ff3b5c]",
  security: "border-[rgba(57,255,20,0.5)] text-[#39ff14]",
  info: "border-[rgba(0,191,255,0.5)] text-[#7de3ff]",
};

export default function ToastContainer() {
  const toasts = useNotificationStore((s) => s.toasts);
  const dismiss = useNotificationStore((s) => s.dismiss);

  return (
    <div className="pointer-events-none fixed bottom-4 right-4 z-[300] flex flex-col gap-2">
      <AnimatePresence>
        {toasts.map((t) => (
          <motion.div
            key={t.id}
            initial={{ opacity: 0, x: 40, scale: 0.95 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 40 }}
            className={`pointer-events-auto min-w-[240px] rounded-xl border bg-[rgba(8,12,28,0.95)] px-4 py-3 shadow-[0_0_24px_rgba(0,191,255,0.15)] backdrop-blur-xl ${typeStyles[t.type] ?? typeStyles.info}`}
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                {t.title && <p className="text-sm font-semibold">{t.title}</p>}
                <p className="text-xs opacity-90">{t.message}</p>
              </div>
              <button
                type="button"
                onClick={() => dismiss(t.id)}
                className="text-[#8ba4b8] hover:text-white"
              >
                ×
              </button>
            </div>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
