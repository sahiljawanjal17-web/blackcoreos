import { motion } from "framer-motion";
import {
  HiOutlineDocument,
  HiOutlineFolder,
  HiOutlineStar,
} from "react-icons/hi2";

export default function WorkspaceGridView({
  files,
  iconScale = 1,
  compact = false,
  onOpenFile,
  onMenuAction,
}) {
  const size = compact ? 56 : 72 * iconScale;

  return (
    <div
      className="workspace-grid-view grid gap-4 p-4"
      style={{
        gap: "var(--workspace-file-gap, 0.65rem)",
        gridTemplateColumns: `repeat(auto-fill, minmax(${size + 40}px, 1fr))`,
      }}
    >
      {files.map((file) => (
        <motion.button
          key={file.id}
          type="button"
          onClick={() => onOpenFile?.(file)}
          onContextMenu={(e) => {
            e.preventDefault();
            onMenuAction?.("Details", file);
          }}
          className="workspace-grid-card neon-card flex flex-col items-center rounded-2xl p-4 text-center"
          style={{ transform: `scale(${iconScale})` }}
          whileHover={{ y: -4, scale: iconScale * 1.03 }}
          whileTap={{ scale: iconScale * 0.97 }}
        >
          {file.kind === "folder" ? (
            <HiOutlineFolder className="text-4xl text-[#00bfff]" style={{ fontSize: size * 0.5 }} />
          ) : (
            <HiOutlineDocument className="text-4xl text-[#7de3ff]" style={{ fontSize: size * 0.45 }} />
          )}
          <span className="mt-2 max-w-full truncate text-xs font-medium text-[#e8f4ff]">
            {file.name}
          </span>
          {file.favorite && <HiOutlineStar className="mt-1 text-[#ffd700]" />}
          <span className="mt-0.5 text-[10px] text-[#6d8fa8]">{file.type}</span>
        </motion.button>
      ))}
    </div>
  );
}
