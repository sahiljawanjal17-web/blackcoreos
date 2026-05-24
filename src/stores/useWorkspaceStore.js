import { create } from "zustand";
import { persist } from "zustand/middleware";
import { getMockWorkspaceFiles } from "../data/content";

function seedFiles(key, language, library) {
  const seed = getMockWorkspaceFiles(library || language);
  return seed.map((f) => ({
    ...f,
    id: `${key}-${f.id}`,
    favorite: false,
    pinned: false,
    locked: false,
    hidden: false,
  }));
}

export const useWorkspaceStore = create(
  persist(
    (set, get) => ({
      workspaces: {},

      getFiles: (key) => get().workspaces[key]?.files ?? null,

      ensureWorkspace: (key, meta) => {
        const existing = get().workspaces[key];
        if (existing?.files?.length) return existing.files;
        const files = seedFiles(key, meta.language, meta.library);
        set((s) => ({
          workspaces: {
            ...s.workspaces,
            [key]: { ...meta, files, updatedAt: Date.now() },
          },
        }));
        return files;
      },

      setFiles: (key, updater) =>
        set((s) => {
          const ws = s.workspaces[key];
          if (!ws) return s;
          const files =
            typeof updater === "function" ? updater(ws.files) : updater;
          return {
            workspaces: {
              ...s.workspaces,
              [key]: { ...ws, files, updatedAt: Date.now() },
            },
          };
        }),

      fileAction: (key, fileId, action, payload) =>
        set((s) => {
          const ws = s.workspaces[key];
          if (!ws) return s;
          let files = [...ws.files];

          const idx = files.findIndex((f) => f.id === fileId);
          if (idx === -1 && action !== "add") return s;
          const file = files[idx];

          switch (action) {
            case "delete":
              files = files.filter((f) => f.id !== fileId);
              break;
            case "rename":
              files[idx] = { ...file, name: payload };
              break;
            case "duplicate": {
              const copy = {
                ...file,
                id: crypto.randomUUID(),
                name: `${file.name.replace(/(\.[^.]+)?$/, "")}_copy${file.name.match(/\.[^.]+$/)?.[0] || ""}`,
                modified: "Just now",
              };
              files.push(copy);
              break;
            }
            case "toggle-favorite":
              files[idx] = { ...file, favorite: !file.favorite };
              break;
            case "toggle-pin":
              files[idx] = { ...file, pinned: !file.pinned };
              break;
            case "toggle-lock":
              files[idx] = { ...file, locked: !file.locked };
              break;
            case "toggle-hide":
              files[idx] = { ...file, hidden: !file.hidden };
              break;
            case "add":
              files.push(payload);
              break;
            default:
              break;
          }

          return {
            workspaces: {
              ...s.workspaces,
              [key]: { ...ws, files, updatedAt: Date.now() },
            },
          };
        }),
    }),
    { name: "devcloud-workspaces" }
  )
);
