import { motion } from "framer-motion";
import { HiOutlineDocument, HiOutlineFolder } from "react-icons/hi2";

export default function WorkspacePreviewPane({ file, workspaceMeta }) {
  if (!file) {
    return (
      <div className="workspace-preview-pane glass-panel flex h-full min-h-[280px] items-center justify-center rounded-2xl border border-dashed border-[rgba(0,170,255,0.2)] p-6">
        <p className="text-sm text-[#6d8fa8]">Select a file to preview</p>
      </div>
    );
  }

  const isCode = ["py", "ipynb", "csv", "default"].includes(file.kind);

  return (
    <motion.div
      key={file.id}
      initial={{ opacity: 0, x: 12 }}
      animate={{ opacity: 1, x: 0 }}
      className="workspace-preview-pane glass-panel h-full min-h-[280px] rounded-2xl p-5"
    >
      <div className="mb-4 flex items-center gap-3 border-b border-[rgba(0,170,255,0.12)] pb-3">
        {file.kind === "folder" ? (
          <HiOutlineFolder className="text-2xl text-[#00bfff]" />
        ) : (
          <HiOutlineDocument className="text-2xl text-[#7de3ff]" />
        )}
        <div>
          <h3 className="font-semibold text-[#e8f4ff]">{file.name}</h3>
          <p className="text-xs text-[#6d8fa8]">{file.type} · {file.size}</p>
        </div>
      </div>

      <dl className="space-y-2 text-xs">
        {[
          ["Modified", file.modified],
          ["Workspace", workspaceMeta?.language ?? "—"],
          ["Pinned", file.pinned ? "Yes" : "No"],
          ["Hidden", file.hidden ? "Yes" : "No"],
        ].map(([k, v]) => (
          <div key={k} className="flex justify-between gap-4">
            <dt className="text-[#6d8fa8]">{k}</dt>
            <dd className="text-[#c8ecff]">{v}</dd>
          </div>
        ))}
      </dl>

      {isCode && file.kind !== "folder" && (
        <pre className="mt-4 max-h-48 overflow-auto rounded-lg border border-[rgba(0,170,255,0.15)] bg-[rgba(5,10,25,0.6)] p-3 text-[11px] leading-relaxed text-[#7de3ff]">
          {`// ${file.name}\n// DevCloud workspace preview\n// Type: ${file.type}`}
        </pre>
      )}
    </motion.div>
  );
}
