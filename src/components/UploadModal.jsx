import { motion } from "framer-motion";
import { useCallback, useState } from "react";
import { HiOutlineCloudArrowUp } from "react-icons/hi2";
import { enforceUploadLimit } from "../engines/storageEngine";
import { useNotificationStore } from "../stores/useNotificationStore";
import { useSettingsStore } from "../stores/useSettingsStore";
import Modal, { GhostButton, PrimaryButton } from "./Modal";

export default function UploadModal({ open, onClose }) {
  const uploadLimitMb = useSettingsStore((s) => (s.draft ?? s.settings).storage.uploadLimitMb);
  const push = useNotificationStore((s) => s.push);
  const [dragOver, setDragOver] = useState(false);
  const [progress, setProgress] = useState(0);
  const [uploading, setUploading] = useState(false);

  const processFiles = useCallback(
    (fileList) => {
      const file = fileList?.[0];
      if (!file) return;
      if (!enforceUploadLimit(file.size, uploadLimitMb)) {
        push({
          type: "error",
          title: "Upload limit",
          message: `File exceeds ${uploadLimitMb} MB limit`,
        });
        return;
      }
      setUploading(true);
      setProgress(0);
      const steps = [12, 35, 58, 78, 92, 100];
      let i = 0;
      const tick = () => {
        if (i >= steps.length) {
          setUploading(false);
          push({ type: "upload", title: "Upload complete", message: file.name });
          return;
        }
        setProgress(steps[i]);
        i += 1;
        setTimeout(tick, 280);
      };
      tick();
    },
    [uploadLimitMb, push]
  );

  const onDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    if (e.dataTransfer.files?.length) processFiles(e.dataTransfer.files);
  };

  return (
    <Modal
      open={open}
      title="Upload Files"
      onClose={onClose}
      footer={
        <>
          <GhostButton onClick={onClose}>Cancel</GhostButton>
          <PrimaryButton onClick={() => processFiles([])}>Upload</PrimaryButton>
        </>
      }
    >
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={onDrop}
        className={`flex min-h-[160px] flex-col items-center justify-center rounded-xl border-2 border-dashed p-8 transition-all ${
          dragOver
            ? "border-[#00cfff] bg-[rgba(0,191,255,0.12)] shadow-[0_0_28px_rgba(0,191,255,0.3)]"
            : "border-[rgba(0,191,255,0.35)] bg-[rgba(0,191,255,0.04)]"
        }`}
      >
        <HiOutlineCloudArrowUp className="mb-3 text-4xl text-[#00bfff]" />
        <p className="text-center text-sm text-[#7de3ff]">
          Drag &amp; drop files here (max {uploadLimitMb} MB)
        </p>
        <input
          type="file"
          className="mt-4 max-w-full text-xs text-[#8ba4b8] file:mr-3 file:rounded-lg file:border-0 file:bg-[#00bfff] file:px-3 file:py-1.5 file:text-[#050816]"
          onChange={(e) => processFiles(e.target.files)}
        />
      </div>

      {(uploading || progress === 100) && (
        <div className="mt-4">
          <div className="mb-1 flex justify-between text-xs text-[#7de3ff]">
            <span>Upload progress</span>
            <span>{progress}%</span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-[rgba(0,191,255,0.1)]">
            <motion.div
              className="h-full rounded-full bg-gradient-to-r from-[#00bfff] to-[#7de3ff] shadow-[0_0_12px_#00bfff]"
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.25 }}
            />
          </div>
        </div>
      )}
    </Modal>
  );
}
