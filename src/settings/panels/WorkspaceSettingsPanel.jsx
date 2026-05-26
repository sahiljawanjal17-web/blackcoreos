import {
  RangeSlider,
  SettingGroup,
  SettingRow,
  SettingSelect,
  SettingToggle,
} from "../SettingsPrimitives";

const VIEW_OPTIONS = ["list", "grid", "compact-grid", "detail", "split"];

export default function WorkspaceSettingsPanel({ s, update }) {
  const w = s.workspace;

  return (
    <>
      <SettingGroup title="View Engine" description="Futuristic file explorer layouts">
        <SettingRow label="Default View">
          <SettingSelect
            value={w.defaultView}
            onChange={(v) => update("workspace", "defaultView", v)}
            options={VIEW_OPTIONS}
          />
        </SettingRow>
        <SettingRow label="Default Sort">
          <SettingSelect
            value={w.defaultSort}
            onChange={(v) => update("workspace", "defaultSort", v)}
            options={["name", "type", "modified", "created", "size"]}
          />
        </SettingRow>
        <SettingRow label="Icon Scale" description="Folders, cards & thumbnails">
          <RangeSlider value={w.iconScale} onChange={(v) => update("workspace", "iconScale", v)} min={0.8} max={1.4} step={0.1} />
        </SettingRow>
      </SettingGroup>

      <SettingGroup title="Density Engine" description="Row spacing & layout rhythm">
        <SettingRow label="File Density">
          <SettingSelect
            value={w.fileDensity}
            onChange={(v) => update("workspace", "fileDensity", v)}
            options={["compact", "normal", "comfortable"]}
          />
        </SettingRow>
        <SettingRow label="Table Spacing">
          <SettingSelect
            value={w.tableSpacing}
            onChange={(v) => update("workspace", "tableSpacing", v)}
            options={["compact", "normal", "relaxed"]}
          />
        </SettingRow>
        <SettingRow label="Compact Workspace" description="Dense navigation & performance">
          <SettingToggle checked={w.compactWorkspace} onChange={(v) => update("workspace", "compactWorkspace", v)} />
        </SettingRow>
      </SettingGroup>

      <SettingGroup title="Workspace Behavior">
        <SettingRow label="Auto-Save" description="Editors, notes & workspace state">
          <SettingToggle checked={w.autoSave} onChange={(v) => update("workspace", "autoSave", v)} />
        </SettingRow>
        <SettingRow label="Show Hidden Files" description="Admin & system-hidden items">
          <SettingToggle checked={w.hiddenFiles} onChange={(v) => update("workspace", "hiddenFiles", v)} />
        </SettingRow>
        <SettingRow label="Preview Pane" description="Code, image & metadata preview">
          <SettingToggle checked={w.previewPane} onChange={(v) => update("workspace", "previewPane", v)} />
        </SettingRow>
        <SettingRow label="Workspace Animations" description="Folder open & card motion">
          <SettingToggle
            checked={w.workspaceAnimations}
            onChange={(v) => update("workspace", "workspaceAnimations", v)}
          />
        </SettingRow>
      </SettingGroup>

      <SettingGroup title="Workspace Memory" description="Restores last layout per session">
        <SettingRow label="Last View" description="Read-only snapshot">
          <span className="text-sm text-[#7de3ff]">{w.memory?.lastView ?? w.defaultView}</span>
        </SettingRow>
        <SettingRow label="Last Sort">
          <span className="text-sm text-[#7de3ff]">{w.memory?.lastSort ?? w.defaultSort}</span>
        </SettingRow>
      </SettingGroup>
    </>
  );
}
