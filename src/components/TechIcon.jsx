import {
  getDatabaseIconClass,
  getLanguageIconClass,
} from "../assets/languageIcons";

/** Official Devicon class-based logos for languages & databases */
export function DeviconLogo({ name, type = "language", className = "" }) {
  const iconClass =
    type === "database"
      ? getDatabaseIconClass(name)
      : getLanguageIconClass(name);

  return (
    <span
      className={`devicon-icon ${iconClass} ${className}`}
      aria-hidden="true"
    />
  );
}
