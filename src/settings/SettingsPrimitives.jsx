import { motion } from "framer-motion";
import { analyzePassword } from "../utils/passwordStrength";

export function SettingGroup({ title, description, children }) {
  return (
    <section className="mb-8 last:mb-0">
      <div className="mb-4 border-b border-[rgba(0,170,255,0.12)] pb-3">
        <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-[#7de3ff]">
          {title}
        </h3>
        {description && (
          <p className="mt-1 text-xs text-[#6d8fa8]">{description}</p>
        )}
      </div>
      <div className="space-y-0">{children}</div>
    </section>
  );
}

export function SettingRow({ label, description, children }) {
  return (
    <div className="flex flex-col gap-2 border-b border-[rgba(0,170,255,0.08)] py-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium text-[#e8f4ff]">{label}</p>
        {description && (
          <p className="mt-0.5 text-xs text-[#6d8fa8]">{description}</p>
        )}
      </div>
      <div className="shrink-0">{children}</div>
    </div>
  );
}

export function SettingSelect({ value, onChange, options }) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="min-w-[160px] rounded-xl border border-[rgba(0,170,255,0.25)] bg-[rgba(5,10,25,0.9)] px-3 py-2 text-sm text-[#e8f4ff] outline-none focus:border-[#00bfff]"
    >
      {options.map((o) => (
        <option key={o} value={o}>
          {o}
        </option>
      ))}
    </select>
  );
}

export function SettingInput({ value, onChange, type = "text", placeholder }) {
  return (
    <input
      type={type}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className="min-w-[200px] rounded-xl border border-[rgba(0,170,255,0.25)] bg-[rgba(5,10,25,0.9)] px-3 py-2 text-sm text-[#e8f4ff] outline-none focus:border-[#00bfff]"
    />
  );
}

export function SettingToggle({ checked, onChange, disabled = false }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      disabled={disabled}
      onClick={() => !disabled && onChange(!checked)}
      className={`relative h-7 w-12 rounded-full border transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${
        checked
          ? "border-[#00bfff] bg-[rgba(0,191,255,0.35)] shadow-[0_0_12px_rgba(0,191,255,0.4)]"
          : "border-[rgba(0,170,255,0.2)] bg-[rgba(10,15,30,0.9)]"
      }`}
    >
      <motion.span
        className="absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white shadow-md"
        animate={{ x: checked ? 20 : 0 }}
        transition={{ type: "spring", stiffness: 500, damping: 30 }}
      />
    </button>
  );
}

export function ColorPicker({ value, onChange }) {
  return (
    <input
      type="color"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="h-10 w-14 cursor-pointer rounded-lg border border-[rgba(0,170,255,0.3)] bg-transparent"
    />
  );
}

export function RangeSlider({ value, onChange, min, max, step = 1, accent = "#00bfff" }) {
  return (
    <input
      type="range"
      min={min}
      max={max}
      step={step}
      value={value}
      onChange={(e) => onChange(Number(e.target.value))}
      className="w-36"
      style={{ accentColor: accent }}
    />
  );
}

export function PasswordStrengthMeter({ password }) {
  const { label, percent } = analyzePassword(password);
  const colors = {
    Weak: "#ff3b5c",
    Medium: "#fbbf24",
    Strong: "#00bfff",
    "Very Strong": "#39ff14",
  };
  return (
    <div className="mt-2 w-full max-w-xs">
      <div className="mb-1 flex justify-between text-xs">
        <span className="text-[#8ba4b8]">Strength</span>
        <span style={{ color: colors[label] || "#00bfff" }}>{label}</span>
      </div>
      <div className="h-1.5 overflow-hidden rounded-full bg-[rgba(0,191,255,0.1)]">
        <motion.div
          className="h-full rounded-full"
          style={{ backgroundColor: colors[label] }}
          animate={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
}
