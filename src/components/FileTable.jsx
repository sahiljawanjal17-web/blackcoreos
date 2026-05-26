import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useRef } from "react";
import {
  HiOutlineDocument,
  HiOutlineDocumentText,
  HiOutlineEllipsisVertical,
  HiOutlineFolder,
  HiOutlineStar,
  HiOutlineTableCells,
} from "react-icons/hi2";
import { SiJupyter, SiPython } from "react-icons/si";

const fileIcons = {
  folder: HiOutlineFolder,
  py: SiPython,
  csv: HiOutlineTableCells,
  ipynb: SiJupyter,
  pdf: HiOutlineDocumentText,
  default: HiOutlineDocument,
};

const MENU_ACTIONS = [
  "Open",
  "Edit",
  "Rename",
  "Duplicate",
  "Move",
  "Copy Path",
  "Download",
  "Share",
  "Favorite",
  "Pin",
  "Lock",
  "Hide",
  "Export",
  "Details",
  "Version History",
  "Delete",
];

export default function FileTable({
  files,
  openMenuId,
  onToggleMenu,
  onMenuAction,
  onCloseMenu,
  showHidden = false,
  detailRows = false,
  onRowClick,
}) {
  const menuRef = useRef(null);

  useEffect(() => {
    const onMouse = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        onCloseMenu();
      }
    };
    const onKey = (e) => {
      if (e.key === "Escape") onCloseMenu();
    };
    document.addEventListener("mousedown", onMouse);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onMouse);
      document.removeEventListener("keydown", onKey);
    };
  }, [onCloseMenu]);

  const visible = files.filter((f) => showHidden || !f.hidden);

  return (
    <div className="glass-panel overflow-hidden rounded-2xl">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[720px] border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-[rgba(0,170,255,0.2)] bg-[rgba(0,191,255,0.04)]">
              {["Name", "Type", "Size", "Last Modified", "Actions"].map((col) => (
                <th
                  key={col}
                  className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-[#7de3ff]"
                >
                  {col}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {visible.map((file) => {
              const Icon = fileIcons[file.kind] ?? fileIcons.default;
              const isFolder = file.kind === "folder";
              return (
                <motion.tr
                  key={file.id}
                  className={`group cursor-pointer border-b border-[rgba(0,170,255,0.08)] workspace-file-row ${
                    detailRows ? "workspace-file-row-detail" : ""
                  }`}
                  onClick={() => onRowClick?.(file)}
                  whileHover={{ backgroundColor: "rgba(0,191,255,0.06)" }}
                >
                  <td className="workspace-file-cell px-4 py-3">
                    <div className="flex items-center gap-2.5">
                      <Icon
                        className={`shrink-0 text-lg ${
                          isFolder ? "text-amber-400" : file.kind === "py" ? "text-[#3776ab]" : "text-[#00bfff]"
                        }`}
                      />
                      <span className="font-medium text-[#e8f4ff]">{file.name}</span>
                      {file.favorite && (
                        <HiOutlineStar className="text-amber-400" title="Favorite" />
                      )}
                      {file.pinned && (
                        <span className="text-[10px] text-[#00bfff]">PIN</span>
                      )}
                      {file.locked && (
                        <span className="text-[10px] text-[#ff3b5c]">LOCK</span>
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-[#8ba4b8]">{file.type}</td>
                  <td className="px-4 py-3 text-[#8ba4b8]">{file.size}</td>
                  <td className="px-4 py-3 text-[#8ba4b8]">{file.modified}</td>
                  <td className="relative px-4 py-3">
                    <motion.button
                      type="button"
                      aria-label={`Actions for ${file.name}`}
                      className="file-actions-trigger rounded-lg p-1.5 text-[#7de3ff] hover:bg-[rgba(0,191,255,0.12)]"
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleMenu(file.id);
                      }}
                      whileTap={{ scale: 0.9 }}
                    >
                      <HiOutlineEllipsisVertical className="text-lg" />
                    </motion.button>
                    <AnimatePresence>
                      {openMenuId === file.id && (
                        <motion.div
                          ref={menuRef}
                          className="absolute right-4 top-full z-50 mt-1 max-h-[280px] min-w-[180px] overflow-y-auto rounded-xl border border-[rgba(0,170,255,0.35)] bg-[rgba(8,12,28,0.97)] py-1 shadow-[0_0_24px_rgba(0,191,255,0.25)] backdrop-blur-xl"
                          initial={{ opacity: 0, scale: 0.88, y: -4 }}
                          animate={{ opacity: 1, scale: 1, y: 0 }}
                          exit={{ opacity: 0, scale: 0.88, y: -4 }}
                          transition={{ type: "spring", stiffness: 420, damping: 28 }}
                        >
                          {MENU_ACTIONS.map((action) => (
                            <button
                              key={action}
                              type="button"
                              className={`block w-full px-4 py-2 text-left text-sm hover:bg-[rgba(0,191,255,0.1)] ${
                                action === "Delete"
                                  ? "text-[#ff3b5c] hover:bg-[rgba(255,59,92,0.12)]"
                                  : "text-[#c8ecff]"
                              }`}
                              onClick={() => onMenuAction(action, file)}
                            >
                              {action}
                              {action === "Favorite" && file.favorite ? " ✓" : ""}
                              {action === "Pin" && file.pinned ? " ✓" : ""}
                            </button>
                          ))}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </td>
                </motion.tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
