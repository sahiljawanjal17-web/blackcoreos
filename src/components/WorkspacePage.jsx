import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useMemo, useState } from "react";
import {
  HiOutlineArrowLeft,
  HiOutlineChartBarSquare,
  HiOutlineCloudArrowUp,
  HiOutlineFolderPlus,
  HiOutlineMagnifyingGlass,
  HiOutlinePlus,
} from "react-icons/hi2";
import { sortWorkspaceFiles } from "../engines/workspaceEngine";
import { useNotificationStore } from "../stores/useNotificationStore";
import { useSettingsStore } from "../stores/useSettingsStore";
import { useWorkspaceStore } from "../stores/useWorkspaceStore";
import { getWorkspaceKey } from "../utils/workspaceKey";
import ChartsPanel from "./ChartsPanel";
import FileTable from "./FileTable";
import Modal, { GhostButton, ModalInput, PrimaryButton } from "./Modal";
import { DeviconLogo } from "./TechIcon";
import UploadModal from "./UploadModal";
import WorkspaceGridView from "./workspace/WorkspaceGridView";
import WorkspacePreviewPane from "./workspace/WorkspacePreviewPane";

const actionButtons = [
  { id: "create-file", label: "Create File", icon: HiOutlinePlus },
  { id: "create-folder", label: "Create Folder", icon: HiOutlineFolderPlus },
  { id: "upload", label: "Upload", icon: HiOutlineCloudArrowUp },
  { id: "charts", label: "Charts", icon: HiOutlineChartBarSquare },
];

export default function WorkspacePage({ workspace, onBack }) {
  const { language, library } = workspace;
  const kind = library ? "library" : "database";
  const workspaceKey = getWorkspaceKey({ language, library, kind });

  const wsSettings = useSettingsStore((s) => (s.draft ?? s.settings).workspace);
  const updateWorkspaceMemory = useSettingsStore((s) => s.updateWorkspaceMemory);
  const autoSave = wsSettings.autoSave;
  const pushToast = useNotificationStore((s) => s.push);
  const ensureWorkspace = useWorkspaceStore((s) => s.ensureWorkspace);
  const fileAction = useWorkspaceStore((s) => s.fileAction);
  const files = useWorkspaceStore(
    (s) => s.workspaces[workspaceKey]?.files ?? []
  );

  const viewMode = wsSettings.memory?.lastView ?? wsSettings.defaultView;
  const activeSort = wsSettings.memory?.lastSort ?? wsSettings.defaultSort;

  useEffect(() => {
    ensureWorkspace(workspaceKey, { language, library, kind });
    updateWorkspaceMemory({
      lastWorkspaceKey: workspaceKey,
      lastView: viewMode,
      lastSort: activeSort,
    });
  }, [workspaceKey, language, library, kind, ensureWorkspace, updateWorkspaceMemory, viewMode, activeSort]);

  const [search, setSearch] = useState("");
  const [openMenuId, setOpenMenuId] = useState(null);
  const [panel, setPanel] = useState(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [showCreateFile, setShowCreateFile] = useState(false);
  const [showCreateFolder, setShowCreateFolder] = useState(false);
  const [showUpload, setShowUpload] = useState(false);
  const [newName, setNewName] = useState("");

  const notifySave = () => {
    if (autoSave) {
      pushToast({
        type: "workspace",
        title: "Auto-saved",
        message: "Workspace updated",
        duration: 2000,
      });
    }
  };

  const filtered = useMemo(() => {
    let list = files.filter((f) => {
      if (!wsSettings.hiddenFiles && f.hidden) return false;
      return f.name.toLowerCase().includes(search.toLowerCase());
    });
    return sortWorkspaceFiles(list, activeSort);
  }, [files, search, activeSort, wsSettings.hiddenFiles]);

  const handleSortChange = (value) => {
    updateWorkspaceMemory({ lastSort: value });
  };

  const handleOpenFile = (file) => {
    setSelectedFile(file);
    updateWorkspaceMemory({ selectedFileId: file.id, previewOpen: true });
  };

  const handleAction = (id) => {
    setPanel(id === "charts" ? "charts" : null);
    if (id === "create-file") setShowCreateFile(true);
    if (id === "create-folder") setShowCreateFolder(true);
    if (id === "upload") setShowUpload(true);
  };

  const addFile = () => {
    const name = newName.trim();
    if (!name) return;
    const ext = name.split(".").pop()?.toLowerCase() ?? "txt";
    const kindMap = { py: "py", csv: "csv", ipynb: "ipynb", pdf: "pdf" };
    fileAction(workspaceKey, null, "add", {
      id: crypto.randomUUID(),
      name,
      kind: kindMap[ext] ?? "default",
      type: ext.toUpperCase(),
      size: "1.2 KB",
      modified: "Just now",
      createdAt: new Date().toISOString(),
      favorite: false,
      pinned: false,
      locked: false,
      hidden: false,
    });
    setNewName("");
    setShowCreateFile(false);
    notifySave();
  };

  const addFolder = () => {
    const name = newName.trim();
    if (!name) return;
    fileAction(workspaceKey, null, "add", {
      id: crypto.randomUUID(),
      name,
      kind: "folder",
      type: "Folder",
      size: "—",
      modified: "Just now",
      createdAt: new Date().toISOString(),
      favorite: false,
      pinned: false,
      locked: false,
      hidden: false,
    });
    setNewName("");
    setShowCreateFolder(false);
    notifySave();
  };

  const onMenuAction = (action, file) => {
    setOpenMenuId(null);
    if (file.locked && !["Open", "Details", "Copy Path"].includes(action)) {
      return;
    }

    switch (action) {
      case "Open":
      case "Details":
        handleOpenFile(file);
        break;
      case "Delete":
        fileAction(workspaceKey, file.id, "delete");
        if (selectedFile?.id === file.id) setSelectedFile(null);
        break;
      case "Rename": {
        const next = window.prompt("Rename to:", file.name);
        if (next?.trim()) fileAction(workspaceKey, file.id, "rename", next.trim());
        break;
      }
      case "Duplicate":
        fileAction(workspaceKey, file.id, "duplicate");
        break;
      case "Favorite":
        fileAction(workspaceKey, file.id, "toggle-favorite");
        break;
      case "Pin":
        fileAction(workspaceKey, file.id, "toggle-pin");
        break;
      case "Lock":
        fileAction(workspaceKey, file.id, "toggle-lock");
        break;
      case "Hide":
        fileAction(workspaceKey, file.id, "toggle-hide");
        break;
      case "Copy Path":
        navigator.clipboard?.writeText(`/${language}/${library || ""}/${file.name}`);
        break;
      default:
        break;
    }
    notifySave();
  };

  const tableSpacingClass =
    wsSettings.tableSpacing === "compact"
      ? "workspace-table-compact"
      : wsSettings.tableSpacing === "relaxed"
        ? "workspace-table-relaxed"
        : "";

  const isGrid =
    viewMode === "grid" ||
    viewMode === "compact-grid";
  const isSplit = viewMode === "split" && wsSettings.previewPane;
  const isDetail = viewMode === "detail";
  const showPreview =
    wsSettings.previewPane && (isSplit || selectedFile);

  const fileList = (
    <div className={`workspace-view-${viewMode} ${tableSpacingClass}`}>
      {isGrid ? (
        <WorkspaceGridView
          files={filtered}
          iconScale={wsSettings.iconScale}
          compact={viewMode === "compact-grid" || wsSettings.compactWorkspace}
          onOpenFile={handleOpenFile}
          onMenuAction={onMenuAction}
        />
      ) : (
        <FileTable
          files={filtered}
          openMenuId={openMenuId}
          onToggleMenu={(id) => setOpenMenuId((prev) => (prev === id ? null : id))}
          onMenuAction={onMenuAction}
          onCloseMenu={() => setOpenMenuId(null)}
          showHidden={wsSettings.hiddenFiles}
          detailRows={isDetail}
          onRowClick={handleOpenFile}
        />
      )}
    </div>
  );

  return (
    <motion.div
      initial={{ opacity: 0, x: 40 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -40 }}
      transition={{ duration: "calc(0.45s * var(--motion-transition-speed, 1))", ease: [0.22, 1, 0.36, 1] }}
      className="workspace-page pb-16"
    >
      <div className="mb-6 flex flex-wrap items-center gap-4">
        <motion.button
          type="button"
          onClick={onBack}
          className="flex items-center gap-2 rounded-xl border border-[rgba(0,170,255,0.3)] px-3 py-2 text-sm text-[#7de3ff] hover:bg-[rgba(0,191,255,0.08)]"
          whileHover={{ x: -2 }}
          whileTap={{ scale: 0.97 }}
        >
          <HiOutlineArrowLeft />
          Back
        </motion.button>

        <div className="flex flex-1 flex-wrap items-center gap-3">
          <DeviconLogo
            name={language}
            type={library ? "language" : "database"}
            className="!text-2xl"
          />
          <div>
            <p className="text-xs uppercase tracking-widest text-[#5a8aaa]">Workspace</p>
            <h1 className="text-xl font-bold text-white md:text-2xl">
              {library ? (
                <>
                  <span className="text-[#7de3ff]">{language}</span>
                  <span className="mx-2 text-[#3d5a70]">&gt;</span>
                  <span>{library} Workspace</span>
                </>
              ) : (
                <span>{language} Workspace</span>
              )}
            </h1>
          </div>
        </div>

        <div className="flex w-full flex-wrap items-center gap-2 sm:ml-auto sm:w-auto">
          <span className="flex items-center gap-1 rounded-lg border border-[rgba(0,170,255,0.2)] px-2 py-1 text-[10px] uppercase tracking-wider text-[#6d8fa8]">
            {viewMode.replace("-", " ")}
          </span>
          <select
            value={activeSort}
            onChange={(e) => handleSortChange(e.target.value)}
            className="rounded-xl border border-[rgba(0,170,255,0.25)] bg-[rgba(5,10,25,0.8)] px-3 py-2 text-xs text-[#7de3ff]"
          >
            <option value="name">Sort: Name</option>
            <option value="type">Sort: Type</option>
            <option value="size">Sort: Size</option>
            <option value="modified">Sort: Modified</option>
            <option value="created">Sort: Created</option>
          </select>
          <div className="relative min-w-[200px] flex-1 sm:max-w-xs">
            <HiOutlineMagnifyingGlass className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#5a8aaa]" />
            <input
              type="search"
              placeholder="Search files..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-xl border border-[rgba(0,170,255,0.25)] bg-[rgba(5,10,25,0.8)] py-2.5 pl-10 pr-4 text-sm outline-none focus:border-[#00bfff]"
            />
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-6 lg:flex-row">
        <aside className="flex shrink-0 flex-row gap-3 lg:w-[88px] lg:flex-col">
          {actionButtons.map((btn) => {
            const Icon = btn.icon;
            const active = panel === btn.id;
            return (
              <motion.button
                key={btn.id}
                type="button"
                onClick={() => handleAction(btn.id)}
                className={`neon-card workspace-action-btn flex flex-1 flex-col items-center justify-center gap-2 rounded-2xl p-4 lg:min-h-[88px] ${
                  active ? "border-[#00cfff] shadow-[0_0_24px_rgba(0,191,255,0.35)]" : ""
                }`}
                whileHover={{ y: -4, scale: 1.02 }}
                whileTap={{ scale: 0.96 }}
              >
                <Icon className="text-2xl text-[#00bfff]" />
                <span className="text-[10px] font-medium text-[#7de3ff] lg:text-xs">{btn.label}</span>
              </motion.button>
            );
          })}
        </aside>

        <div
          className={`min-w-0 flex-1 ${isSplit ? "grid gap-4 lg:grid-cols-[1fr_minmax(260px,340px)]" : ""}`}
        >
          <div className="space-y-6">{fileList}</div>
          {showPreview && (
            <WorkspacePreviewPane
              file={selectedFile}
              workspaceMeta={{ language, library }}
            />
          )}
        </div>
      </div>

      <AnimatePresence>
        {panel === "charts" && (
          <ChartsPanel files={files} onClose={() => setPanel(null)} />
        )}
      </AnimatePresence>

      <Modal
        open={showCreateFile}
        title="Create File"
        onClose={() => { setShowCreateFile(false); setNewName(""); }}
        footer={
          <>
            <GhostButton onClick={() => { setShowCreateFile(false); setNewName(""); }}>Cancel</GhostButton>
            <PrimaryButton onClick={addFile}>Create</PrimaryButton>
          </>
        }
      >
        <ModalInput value={newName} onChange={(e) => setNewName(e.target.value)} placeholder="e.g. analysis.py" onKeyDown={(e) => e.key === "Enter" && addFile()} />
      </Modal>

      <Modal
        open={showCreateFolder}
        title="Create Folder"
        onClose={() => { setShowCreateFolder(false); setNewName(""); }}
        footer={
          <>
            <GhostButton onClick={() => { setShowCreateFolder(false); setNewName(""); }}>Cancel</GhostButton>
            <PrimaryButton onClick={addFolder}>Create</PrimaryButton>
          </>
        }
      >
        <ModalInput value={newName} onChange={(e) => setNewName(e.target.value)} placeholder="e.g. datasets" onKeyDown={(e) => e.key === "Enter" && addFolder()} />
      </Modal>

      <UploadModal open={showUpload} onClose={() => setShowUpload(false)} />
    </motion.div>
  );
}
