const DENSITY_GAP = {
  compact: "0.35rem",
  normal: "0.65rem",
  comfortable: "1rem",
};

export function applyWorkspaceEngine(root, workspace) {
  const memory = workspace.memory ?? {};
  root.setAttribute("data-workspace-view", workspace.defaultView);
  root.setAttribute("data-table-spacing", workspace.tableSpacing);
  root.setAttribute("data-file-density", workspace.fileDensity);
  root.setAttribute("data-icon-scale", String(workspace.iconScale));
  root.setAttribute("data-workspace-sort", workspace.defaultSort);

  root.classList.toggle("compact-workspace", workspace.compactWorkspace);
  root.classList.toggle("workspace-animations-off", !workspace.workspaceAnimations);
  root.classList.toggle("workspace-preview-on", workspace.previewPane);
  root.classList.toggle("workspace-hidden-files", workspace.hiddenFiles);

  const gap = DENSITY_GAP[workspace.fileDensity] ?? DENSITY_GAP.normal;
  root.style.setProperty("--workspace-file-gap", gap);
  root.style.setProperty("--workspace-icon-scale", String(workspace.iconScale));

  if (workspace.compactWorkspace) {
    root.style.setProperty("--workspace-row-pad", "0.35rem");
  } else if (workspace.tableSpacing === "relaxed") {
    root.style.setProperty("--workspace-row-pad", "1rem");
  } else if (workspace.tableSpacing === "compact") {
    root.style.setProperty("--workspace-row-pad", "0.4rem");
  } else {
    root.style.setProperty("--workspace-row-pad", "0.65rem");
  }

  window.__DEVCLOUD_WORKSPACE__ = { settings: workspace, memory };
  return memory;
}

export function sortWorkspaceFiles(files, sortBy) {
  return [...files].sort((a, b) => {
    if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
    if (sortBy === "name") return a.name.localeCompare(b.name);
    if (sortBy === "type") return a.type.localeCompare(b.type);
    if (sortBy === "size") return a.size.localeCompare(b.size);
    if (sortBy === "modified") return a.modified.localeCompare(b.modified);
    if (sortBy === "created") return (a.createdAt ?? a.modified).localeCompare(b.createdAt ?? b.modified);
    return 0;
  });
}
