import { create } from "zustand";
import { persist } from "zustand/middleware";
import { databases, programmingLanguages } from "../data/content";

function fuzzyScore(text, query) {
  const t = text.toLowerCase();
  const q = query.toLowerCase();
  if (t === q) return 100;
  if (t.startsWith(q)) return 80;
  if (t.includes(q)) return 50;
  return 0;
}

export function buildGlobalSearchIndex(workspaces = {}) {
  const items = [];

  programmingLanguages.forEach((lang) => {
    items.push({
      id: `lang-${lang.name}`,
      type: "language",
      label: lang.name,
      sub: "Programming Language",
      action: { kind: "library", language: lang.name, library: lang.libraries[0] },
    });
    lang.libraries.forEach((lib) => {
      items.push({
        id: `lib-${lang.name}-${lib}`,
        type: "library",
        label: `${lang.name} › ${lib}`,
        sub: "Library Workspace",
        action: { kind: "library", language: lang.name, library: lib },
      });
    });
  });

  databases.forEach((db) => {
    items.push({
      id: `db-${db}`,
      type: "database",
      label: db,
      sub: "Database Workspace",
      action: { kind: "database", language: db, library: "" },
    });
  });

  Object.entries(workspaces).forEach(([key, ws]) => {
    ws.files?.forEach((f) => {
      items.push({
        id: `file-${key}-${f.id}`,
        type: f.kind === "folder" ? "folder" : "file",
        label: f.name,
        sub: `${ws.language ?? ""} ${ws.library ?? ""}`.trim() || key,
        action: { kind: "workspace-file", workspaceKey: key, fileId: f.id, meta: ws },
      });
    });
  });

  return items;
}

export const useSearchStore = create(
  persist(
    (set) => ({
      query: "",
      results: [],
      recent: [],
      open: false,
      selectedIndex: 0,

      setQuery: (query, workspaces) => {
        const index = buildGlobalSearchIndex(workspaces);
        const q = query.trim();
        let results = [];
        if (q) {
          results = index
            .map((item) => ({
              ...item,
              score: Math.max(
                fuzzyScore(item.label, q),
                fuzzyScore(item.sub, q),
                fuzzyScore(item.type, q)
              ),
            }))
            .filter((x) => x.score > 0)
            .sort((a, b) => b.score - a.score)
            .slice(0, 12);
        }
        set({ query, results, selectedIndex: 0 });
      },

      addRecent: (item) =>
        set((s) => ({
          recent: [item, ...s.recent.filter((r) => r.id !== item.id)].slice(0, 8),
        })),

      clearRecent: () => set({ recent: [] }),

      setOpen: (open) => set({ open }),

      moveSelection: (delta) =>
        set((s) => {
          const max = s.results.length - 1;
          if (max < 0) return s;
          return {
            selectedIndex: Math.max(0, Math.min(max, s.selectedIndex + delta)),
          };
        }),
    }),
    {
      name: "devcloud-search",
      partialize: (s) => ({ recent: s.recent }),
    }
  )
);
