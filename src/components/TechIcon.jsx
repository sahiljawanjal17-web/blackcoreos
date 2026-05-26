import {
  getDatabaseIconClass,
  getLanguageIconClass,
} from "../assets/languageIcons";

/** Fallback text-based logos for languages & databases */
export function DeviconLogo({ name, type = "language", className = "" }) {
  const text =
    type === "database"
      ? getDatabaseIconClass(name)
      : getLanguageIconClass(name);

  return (
    <span
      className={`flex items-center justify-center font-bold text-[#00bfff] ${className}`}
      aria-hidden="true"
      style={{ fontSize: 'inherit' }}
    >
      {text}
    </span>
  );
}
