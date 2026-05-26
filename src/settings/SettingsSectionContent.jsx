import { motion } from "framer-motion";
import { clearAppCache } from "../engines/storageEngine";
import { useNotificationStore } from "../stores/useNotificationStore";
import { useSettingsStore } from "../stores/useSettingsStore";
import { useWorkspaceStore } from "../stores/useWorkspaceStore";
import AccountSettingsPanel from "./panels/AccountSettingsPanel";
import AppearanceSettingsPanel from "./panels/AppearanceSettingsPanel";
import DangerZonePanel from "./panels/DangerZonePanel";
import GeneralSettingsPanel from "./panels/GeneralSettingsPanel";
import PrivacySettingsPanel from "./panels/PrivacySettingsPanel";
import SecuritySettingsPanel from "./panels/SecuritySettingsPanel";
import WorkspaceSettingsPanel from "./panels/WorkspaceSettingsPanel";
import {
  RangeSlider,
  SettingRow,
  SettingSelect,
  SettingToggle,
} from "./SettingsPrimitives";

export default function SettingsSectionContent({ sectionId, draft, update }) {
  const s = draft;
  const push = useNotificationStore((st) => st.push);
  const workspaces = useWorkspaceStore((st) => st.workspaces);
  const {
    exportSettingsFile,
    exportWorkspacesFile,
    exportFullFile,
    importSettingsJson,
    createBackupSnapshot,
    listRestorePoints,
    restoreSnapshot,
    clearAllBackups,
  } = useSettingsStore();

  if (!s) return null;

  switch (sectionId) {
    case "general":
      return <GeneralSettingsPanel s={s} update={update} />;

    case "appearance":
      return <AppearanceSettingsPanel s={s} update={update} />;

    case "security":
      return <SecuritySettingsPanel />;

    case "privacy":
      return <PrivacySettingsPanel s={s} update={update} />;

    case "workspace":
      return <WorkspaceSettingsPanel s={s} update={update} />;

    case "notifications":
      return Object.entries(s.notifications).map(([key, val]) => (
        <SettingRow key={key} label={key.replace(/([A-Z])/g, " $1").replace(/^./, (c) => c.toUpperCase())}>
          <SettingToggle checked={val} onChange={(v) => update("notifications", key, v)} />
        </SettingRow>
      ));

    case "storage": {
      const used = s.storage.storageUsedGb ?? 0;
      const pct = Math.min(100, (used / s.storage.storageLimitGb) * 100);
      return (
        <>
          <SettingRow label="Storage Used">
            <span className="text-sm text-[#7de3ff]">
              {used.toFixed(2)} GB / {s.storage.storageLimitGb} GB
            </span>
          </SettingRow>
          <div className="mb-6 h-2.5 overflow-hidden rounded-full bg-[rgba(0,191,255,0.1)]">
            <motion.div
              className="h-full rounded-full bg-gradient-to-r from-[#00bfff] to-[#7de3ff]"
              style={{ width: `${pct}%` }}
            />
          </div>
          <SettingRow label="Upload Limit (MB)">
            <RangeSlider
              value={s.storage.uploadLimitMb}
              onChange={(v) => update("storage", "uploadLimitMb", v)}
              min={100}
              max={2000}
              step={50}
            />
          </SettingRow>
          <SettingRow label="Trash Auto-Delete (days)">
            <RangeSlider
              value={s.storage.trashAutoDeleteDays}
              onChange={(v) => update("storage", "trashAutoDeleteDays", v)}
              min={7}
              max={90}
            />
          </SettingRow>
          {Object.entries(s.storage)
            .filter(([k]) => typeof s.storage[k] === "boolean")
            .map(([key, val]) => (
              <SettingRow key={key} label={key.replace(/([A-Z])/g, " $1")}>
                <SettingToggle checked={val} onChange={(v) => update("storage", key, v)} />
              </SettingRow>
            ))}
          <button
            type="button"
            className="mt-4 rounded-xl border border-[rgba(0,191,255,0.35)] px-4 py-2 text-sm text-[#7de3ff]"
            onClick={() => {
              const n = clearAppCache();
              push({ type: "success", title: "Cache", message: `Cleared ${n} cache entries` });
            }}
          >
            Clear Cache Now
          </button>
        </>
      );
    }

    case "backup":
      return (
        <>
          <SettingRow label="Auto Backup">
            <SettingToggle checked={s.backup.autoBackup} onChange={(v) => update("backup", "autoBackup", v)} />
          </SettingRow>
          <SettingRow label="Frequency">
            <SettingSelect
              value={s.backup.frequency}
              onChange={(v) => update("backup", "frequency", v)}
              options={["Hourly", "Daily", "Weekly"]}
            />
          </SettingRow>
          <SettingRow label="Cloud Backup">
            <SettingToggle checked={s.backup.cloudBackup} onChange={(v) => update("backup", "cloudBackup", v)} />
          </SettingRow>
          <SettingRow label="Last Backup">
            <span className="text-sm text-[#7de3ff]">{s.backup.lastBackup}</span>
          </SettingRow>
          <SettingRow label="Restore Points">
            <span className="text-sm text-[#8ba4b8]">{s.backup.restorePoints} available</span>
          </SettingRow>
          <button
            type="button"
            className="mt-2 rounded-xl border border-[rgba(0,191,255,0.35)] px-4 py-2.5 text-sm text-[#7de3ff] hover:bg-[rgba(0,191,255,0.08)]"
            onClick={() => {
              createBackupSnapshot(workspaces);
              push({ type: "backup", title: "Restore Point", message: "Snapshot created" });
            }}
          >
            Create Restore Point
          </button>
          <button
            type="button"
            className="ml-3 mt-2 rounded-xl border border-[rgba(0,191,255,0.35)] px-4 py-2.5 text-sm text-[#7de3ff]"
            onClick={() => exportFullFile(workspaces)}
          >
            Manual Backup Now
          </button>
          <button
            type="button"
            className="ml-3 mt-2 rounded-xl border border-[rgba(255,59,92,0.35)] px-4 py-2.5 text-sm text-[#ff3b5c]"
            onClick={() => {
              clearAllBackups();
              push({ type: "backup", title: "Backups", message: "All restore points cleared" });
            }}
          >
            Remove All Backups
          </button>
          <div className="mt-4 space-y-2">
            {listRestorePoints()
              .slice(0, 5)
              .map((p) => (
                <button
                  key={p.id}
                  type="button"
                  className="block w-full rounded-lg border border-[rgba(0,170,255,0.2)] px-3 py-2 text-left text-xs text-[#8ba4b8] hover:bg-[rgba(0,191,255,0.08)]"
                  onClick={() => {
                    restoreSnapshot(p.id);
                    push({ type: "backup", title: "Restored", message: p.label });
                  }}
                >
                  {p.label} — {new Date(p.createdAt).toLocaleString()}
                </button>
              ))}
          </div>
        </>
      );

    case "import-export":
      return (
        <div className="grid gap-3 sm:grid-cols-2">
          {[
            ["Export Settings", () => exportSettingsFile()],
            [
              "Import Settings",
              () => {
                const j = prompt("Paste settings JSON");
                if (!j) return;
                const r = importSettingsJson(j);
                push(
                  r.ok
                    ? { type: "success", title: "Import", message: "Settings imported" }
                    : { type: "error", title: "Import", message: r.error }
                );
              },
            ],
            ["Export Workspaces", () => exportWorkspacesFile(workspaces)],
            ["Full Backup", () => exportFullFile(workspaces)],
          ].map(([label, action]) => (
            <button
              key={label}
              type="button"
              onClick={action}
              className="neon-card rounded-xl px-4 py-4 text-left text-sm text-[#7de3ff] hover:border-[#00cfff]"
            >
              {label}
            </button>
          ))}
        </div>
      );

    case "account":
      return <AccountSettingsPanel />;

    case "danger":
      return <DangerZonePanel />;

    case "system":
      return (
        <>
          {[
            ["Application Version", "v3.2.1"],
            ["Current Theme", `Neon (${s.appearance.primaryNeon})`],
            ["Animation Engine", s.general.animations ? "Framer Motion (on)" : "Disabled"],
            ["Platform", "Web"],
            [
              "Browser",
              typeof navigator !== "undefined"
                ? navigator.userAgent.split(" ").slice(-2).join(" ")
                : "—",
            ],
            ["Update Channel", "Stable"],
            [
              "Memory",
              typeof performance !== "undefined" && performance.memory
                ? `${Math.round(performance.memory.usedJSHeapSize / 1048576)} MB used`
                : "N/A",
            ],
          ].map(([k, v]) => (
            <SettingRow key={k} label={k}>
              <span className="text-sm text-[#8ba4b8]">{v}</span>
            </SettingRow>
          ))}
        </>
      );

    default:
      return <p className="text-[#8ba4b8]">Section not found.</p>;
  }
}
