import { motion } from "framer-motion";
import { useMemo, useState } from "react";
import { chartSampleData } from "../data/content";

export default function ChartsPanel({ files, onClose }) {
  const csvFiles = files.filter((f) => f.kind === "csv");
  const [selectedFile, setSelectedFile] = useState(
    csvFiles[0]?.name ?? "dataset_export.csv"
  );
  const [chartType, setChartType] = useState("line");

  const points = useMemo(() => {
    const data = chartSampleData;
    const w = 480;
    const h = 200;
    const pad = 24;
    const max = Math.max(...data);
    const min = Math.min(...data);
    const range = max - min || 1;
    const coords = data.map((v, i) => {
      const x = pad + (i / (data.length - 1)) * (w - pad * 2);
      const y = h - pad - ((v - min) / range) * (h - pad * 2);
      return { x, y };
    });
    const line = coords.map((p, i) => `${i === 0 ? "M" : "L"}${p.x},${p.y}`).join(" ");
    return { line, coords, w, h };
  }, []);

  return (
    <motion.div
      className="glass-panel rounded-2xl p-5 md:p-6"
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 20 }}
      transition={{ duration: 0.3 }}
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h3 className="text-lg font-semibold text-[#7de3ff]">Analytics Charts</h3>
        <button
          type="button"
          onClick={onClose}
          className="rounded-lg border border-[rgba(0,170,255,0.3)] px-3 py-1 text-xs text-[#7de3ff] hover:bg-[rgba(0,191,255,0.1)]"
        >
          Close
        </button>
      </div>

      <div className="mb-4 flex flex-wrap gap-3">
        <label className="flex flex-col gap-1 text-xs text-[#8ba4b8]">
          Select File
          <select
            value={selectedFile}
            onChange={(e) => setSelectedFile(e.target.value)}
            className="rounded-lg border border-[rgba(0,170,255,0.25)] bg-[rgba(5,10,25,0.9)] px-3 py-2 text-sm text-[#e8f4ff] outline-none focus:border-[#00bfff]"
          >
            {csvFiles.length > 0 ? (
              csvFiles.map((f) => (
                <option key={f.id} value={f.name}>
                  {f.name}
                </option>
              ))
            ) : (
              <option>dataset_export.csv</option>
            )}
          </select>
        </label>
        <label className="flex flex-col gap-1 text-xs text-[#8ba4b8]">
          Chart Type
          <select
            value={chartType}
            onChange={(e) => setChartType(e.target.value)}
            className="rounded-lg border border-[rgba(0,170,255,0.25)] bg-[rgba(5,10,25,0.9)] px-3 py-2 text-sm text-[#e8f4ff] outline-none focus:border-[#00bfff]"
          >
            <option value="line">Line</option>
            <option value="area">Area</option>
          </select>
        </label>
      </div>

      <div className="relative overflow-hidden rounded-xl border border-[rgba(0,170,255,0.2)] bg-[rgba(3,6,18,0.9)] p-4">
        <svg
          viewBox={`0 0 ${points.w} ${points.h}`}
          className="h-auto w-full max-w-full"
          aria-label="Sample analytics chart"
        >
          <defs>
            <linearGradient id="lineGlow" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#00bfff" stopOpacity="0.2" />
              <stop offset="50%" stopColor="#00bfff" stopOpacity="1" />
              <stop offset="100%" stopColor="#7de3ff" stopOpacity="0.8" />
            </linearGradient>
            <filter id="glow">
              <feGaussianBlur stdDeviation="2" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>
          {[0, 1, 2, 3, 4].map((i) => (
            <line
              key={i}
              x1={24}
              y1={24 + i * 38}
              x2={points.w - 24}
              y2={24 + i * 38}
              stroke="rgba(0,191,255,0.08)"
              strokeWidth="1"
            />
          ))}
          <motion.path
            d={points.line}
            fill="none"
            stroke="url(#lineGlow)"
            strokeWidth="3"
            strokeLinecap="round"
            filter="url(#glow)"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 1.2, ease: "easeOut" }}
          />
          {points.coords.map((p, i) => (
            <motion.circle
              key={i}
              cx={p.x}
              cy={p.y}
              r="5"
              fill="#050816"
              stroke="#00bfff"
              strokeWidth="2"
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.08 * i }}
            />
          ))}
        </svg>
      </div>
    </motion.div>
  );
}
