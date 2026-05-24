/** Unique isolated workspace identifier */
export function getWorkspaceKey({ language, library, kind = "library" }) {
  const lang = String(language || "").trim();
  const lib = String(library || "").trim();
  if (kind === "database" || (!lib && lang)) {
    return `db:${lang}`;
  }
  return `lib:${lang}:${lib}`;
}
