import { motion } from "framer-motion";

export default function LiveAppearancePreview({ appearance, general }) {
  const reduce = general?.motionReduction || !general?.animations;
  const perf = general?.performanceMode;

  return (
    <div className="neon-card mt-6 rounded-2xl p-4">
      <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-[#7de3ff]">
        Live Render Preview
      </p>
      <motion.div
        className="relative overflow-hidden rounded-xl border p-5"
        style={{
          borderColor: appearance.primaryNeon,
          borderRadius: appearance.borderRadius,
          boxShadow: `0 0 ${appearance.shadowIntensity / 3}px ${appearance.primaryNeon}44`,
          background: `color-mix(in srgb, ${appearance.cardBackground} ${appearance.glassTransparency * 100}%, transparent)`,
          backdropFilter: `blur(${perf ? Math.min(appearance.blurIntensity, 6) : appearance.blurIntensity}px)`,
          fontFamily: appearance.fontFamily,
          fontSize: appearance.fontSize,
        }}
        whileHover={
          reduce
            ? {}
            : {
                scale: 1.01,
                boxShadow: `0 0 ${appearance.shadowIntensity / 2}px ${appearance.primaryNeon}66`,
              }
        }
        transition={{ duration: appearance.transitionSpeed * 0.3 }}
      >
        <div
          className="mb-3 flex items-center gap-2 rounded-lg border px-3 py-2"
          style={{
            borderColor: `${appearance.primaryNeon}55`,
            color: appearance.secondaryNeon,
          }}
        >
          <span
            className="h-2 w-2 rounded-full"
            style={{
              background: appearance.primaryNeon,
              boxShadow: `0 0 8px ${appearance.primaryNeon}`,
            }}
          />
          DevCloud OS Panel
        </div>
        <p style={{ color: appearance.secondaryNeon }} className="text-sm">
          Typography · glow · glass depth
        </p>
        <motion.button
          type="button"
          className="mt-4 rounded-lg px-4 py-2 text-xs font-semibold"
          style={{
            background: `color-mix(in srgb, ${appearance.primaryNeon} 25%, transparent)`,
            color: appearance.primaryNeon,
            borderRadius: Math.max(8, appearance.borderRadius - 4),
            border: `1px solid ${appearance.primaryNeon}66`,
          }}
          whileHover={reduce ? {} : { scale: 1.03 }}
          whileTap={reduce ? {} : { scale: 0.98 }}
        >
          Hover pulse
        </motion.button>
      </motion.div>
    </div>
  );
}
