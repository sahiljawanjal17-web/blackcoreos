import { motion } from "framer-motion";
import { useState } from "react";
import { clearAppCache } from "../engines/storageEngine";
import { useAuthStore } from "../stores/useAuthStore";
import { useNotificationStore } from "../stores/useNotificationStore";
import { useSettingsStore } from "../stores/useSettingsStore";
import { useSecurityStore } from "../stores/useSecurityStore";
import { useWorkspaceStore } from "../stores/useWorkspaceStore";
import { analyzePassword } from "../utils/passwordStrength";
import ConfirmDangerModal from "./ConfirmDangerModal";
import {
  ColorPicker,
  PasswordStrengthMeter,
  RangeSlider,
  SettingInput,
  SettingRow,
  SettingSelect,
  SettingToggle,
} from "./SettingsPrimitives";

export default function SettingsSectionContent({ sectionId, draft, update }) {
  const s = draft;
  const { user } = useAuthStore();
  const push = useNotificationStore((s) => s.push);
  const workspaces = useWorkspaceStore((s) => s.workspaces);
  const {
    setSecurityPassword,
    exportSettingsFile,
    exportWorkspacesFile,
    exportFullFile,
    importSettingsJson,
    createBackupSnapshot,
    listRestorePoints,
    restoreSnapshot,
    resetAll,
  } = useSettingsStore();
  const {
    passwordEnabled,
    fingerprintEnabled,
    faceLockEnabled,
    setPasswordEnabled,
    setFingerprintEnabled,
    setFaceLockEnabled,
    setPasswordHash,
    setPasswordType,
    setFingerprintData,
    setFaceData,
    setRecoveryCodes,
    setRecoveryEmail,
    sessionTimeout,
    setSessionTimeout,
    autoLock,
    setAutoLock,
    trustedDevices,
    removeTrustedDevice,
    allowSkip,
    setAllowSkip,
    requireAuthentication,
    setRequireAuthentication,
    failedAttempts,
    recentActivity,
    hiddenOwnerMode,
    stealthMode,
    setHiddenOwnerMode,
    setStealthMode,
    setHiddenEditingControls,
    setHiddenAdminTools,
    setHiddenTripleDotMenus,
    setPrivateWorkspaceMode,
    setSecureViewingMode,
    setHiddenStorageProtection,
  } = useSecurityStore();
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [dangerModal, setDangerModal] = useState(null);

  if (!s) return null;

  switch (sectionId) {
    case "general":
      return (
        <>
          <SettingRow label="Language">
            <SettingSelect value={s.general.language} onChange={(v) => update("general", "language", v)} options={["English", "Spanish", "Hindi", "French"]} />
          </SettingRow>
          <SettingRow label="Time Zone">
            <SettingSelect value={s.general.timezone} onChange={(v) => update("general", "timezone", v)} options={["UTC+00:00", "UTC-05:00", "UTC+01:00", "UTC+05:30"]} />
          </SettingRow>
          <SettingRow label="Date Format">
            <SettingSelect value={s.general.dateFormat} onChange={(v) => update("general", "dateFormat", v)} options={["MM/DD/YYYY", "DD/MM/YYYY", "YYYY-MM-DD"]} />
          </SettingRow>
          <SettingRow label="Animations" description="Cinematic UI motion">
            <SettingToggle checked={s.general.animations} onChange={(v) => update("general", "animations", v)} />
          </SettingRow>
          <SettingRow label="Compact Mode">
            <SettingToggle checked={s.general.compactMode} onChange={(v) => update("general", "compactMode", v)} />
          </SettingRow>
          <SettingRow label="Startup Animation">
            <SettingToggle checked={s.general.startupAnimation} onChange={(v) => update("general", "startupAnimation", v)} />
          </SettingRow>
          <SettingRow label="Performance Mode">
            <SettingToggle checked={s.general.performanceMode} onChange={(v) => update("general", "performanceMode", v)} />
          </SettingRow>
          <SettingRow label="Reduce Motion">
            <SettingToggle checked={s.general.motionReduction} onChange={(v) => update("general", "motionReduction", v)} />
          </SettingRow>
          <SettingRow label="Keyboard Shortcuts">
            <SettingToggle checked={s.general.keyboardShortcuts} onChange={(v) => update("general", "keyboardShortcuts", v)} />
          </SettingRow>
          <SettingRow label="Accessibility Options">
            <SettingToggle checked={s.general.accessibility} onChange={(v) => update("general", "accessibility", v)} />
          </SettingRow>
          <SettingRow label="UI Density">
            <SettingSelect value={s.general.uiDensity} onChange={(v) => update("general", "uiDensity", v)} options={["compact", "comfortable", "spacious"]} />
          </SettingRow>
          <SettingRow label="Smooth Scrolling">
            <SettingToggle checked={s.general.smoothScrolling} onChange={(v) => update("general", "smoothScrolling", v)} />
          </SettingRow>
          <SettingRow label="Hover Intensity">
            <RangeSlider value={s.general.hoverIntensity} onChange={(v) => update("general", "hoverIntensity", v)} min={0} max={100} />
          </SettingRow>
          <SettingRow label="Cursor Glow Intensity">
            <RangeSlider value={s.general.cursorGlowIntensity} onChange={(v) => update("general", "cursorGlowIntensity", v)} min={0} max={100} />
          </SettingRow>
        </>
      );

    case "appearance":
      return (
        <>
          <SettingRow label="Primary Neon"><ColorPicker value={s.appearance.primaryNeon} onChange={(v) => update("appearance", "primaryNeon", v)} /></SettingRow>
          <SettingRow label="Secondary Neon"><ColorPicker value={s.appearance.secondaryNeon} onChange={(v) => update("appearance", "secondaryNeon", v)} /></SettingRow>
          <SettingRow label="Accent Glow"><ColorPicker value={s.appearance.accentGlow} onChange={(v) => update("appearance", "accentGlow", v)} /></SettingRow>
          <SettingRow label="Card Background"><ColorPicker value={s.appearance.cardBackground} onChange={(v) => update("appearance", "cardBackground", v)} /></SettingRow>
          <SettingRow label="Sidebar Color"><ColorPicker value={s.appearance.sidebarColor} onChange={(v) => update("appearance", "sidebarColor", v)} /></SettingRow>
          <SettingRow label="Workspace Background"><ColorPicker value={s.appearance.workspaceBackground} onChange={(v) => update("appearance", "workspaceBackground", v)} /></SettingRow>
          <SettingRow label="Blur Intensity"><RangeSlider value={s.appearance.blurIntensity} onChange={(v) => update("appearance", "blurIntensity", v)} min={4} max={24} /></SettingRow>
          <SettingRow label="Glass Transparency"><RangeSlider value={s.appearance.glassTransparency} onChange={(v) => update("appearance", "glassTransparency", v)} min={0.5} max={1} step={0.02} /></SettingRow>
          <SettingRow label="Border Glow"><RangeSlider value={s.appearance.borderGlow} onChange={(v) => update("appearance", "borderGlow", v)} min={0} max={1} step={0.05} /></SettingRow>
          <SettingRow label="Shadow Intensity"><RangeSlider value={s.appearance.shadowIntensity} onChange={(v) => update("appearance", "shadowIntensity", v)} min={0} max={100} /></SettingRow>
          <SettingRow label="Animation Speed"><RangeSlider value={s.appearance.animationSpeed} onChange={(v) => update("appearance", "animationSpeed", v)} min={0.5} max={2} step={0.1} /></SettingRow>
          <SettingRow label="Transition Speed"><RangeSlider value={s.appearance.transitionSpeed} onChange={(v) => update("appearance", "transitionSpeed", v)} min={0.5} max={2} step={0.1} /></SettingRow>
          <SettingRow label="Hover Intensity"><RangeSlider value={s.appearance.hoverIntensity} onChange={(v) => update("appearance", "hoverIntensity", v)} min={0} max={100} /></SettingRow>
          <SettingRow label="Font Family">
            <SettingSelect value={s.appearance.fontFamily} onChange={(v) => update("appearance", "fontFamily", v)} options={["Segoe UI, system-ui, sans-serif", "Inter, sans-serif", "Roboto, sans-serif"]} />
          </SettingRow>
          <SettingRow label="Font Size"><RangeSlider value={s.appearance.fontSize} onChange={(v) => update("appearance", "fontSize", v)} min={12} max={20} /></SettingRow>
          <SettingRow label="Rounded Corners"><RangeSlider value={s.appearance.borderRadius} onChange={(v) => update("appearance", "borderRadius", v)} min={8} max={28} /></SettingRow>
          <div className="neon-card mt-6 rounded-2xl p-4">
            <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-[#7de3ff]">Live Preview</p>
            <div
              className="rounded-xl border p-5 transition-all duration-300"
              style={{
                borderColor: s.appearance.primaryNeon,
                borderRadius: s.appearance.borderRadius,
                boxShadow: `0 0 ${s.appearance.shadowIntensity / 4}px ${s.appearance.primaryNeon}55`,
                background: `color-mix(in srgb, ${s.appearance.cardBackground} ${s.appearance.glassTransparency * 100}%, transparent)`,
                backdropFilter: `blur(${s.appearance.blurIntensity}px)`,
              }}
            >
              <span style={{ color: s.appearance.secondaryNeon, fontSize: s.appearance.fontSize }}>
                DevCloud cinematic preview
              </span>
            </div>
          </div>
        </>
      );

    case "security":
      return (
        <>
          {/* PASSWORD SECTION */}
          <div className="mb-6 rounded-xl border border-[rgba(57,255,20,0.2)] bg-[rgba(57,255,20,0.03)] p-4">
            <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider text-[#39ff14]">Password Authentication</h3>
            <SettingRow label="Enable Password Lock">
              <SettingToggle checked={passwordEnabled} onChange={(v) => setPasswordEnabled(v)} />
            </SettingRow>
            {passwordEnabled && (
              <>
                <SettingRow label="New Password">
                  <SettingInput type="password" value={newPassword} onChange={setNewPassword} placeholder="Enter new password" />
                </SettingRow>
                {newPassword && <PasswordStrengthMeter password={newPassword} />}
                <SettingRow label="Confirm Password">
                  <SettingInput type="password" value={confirmPassword} onChange={setConfirmPassword} placeholder="Confirm password" />
                </SettingRow>
                <div className="mt-2 flex flex-wrap gap-2">
                  <button
                    type="button"
                    className="rounded-xl border border-[rgba(57,255,20,0.4)] px-4 py-2 text-sm text-[#39ff14]"
                    onClick={async () => {
                      if (newPassword !== confirmPassword) {
                        push({ type: "error", title: "Password", message: "Passwords do not match" });
                        return;
                      }
                      // Hash and set password
                      const { hashPassword } = await import("../engines/securityEngine");
                      const hash = await hashPassword(newPassword);
                      setPasswordHash(hash);
                      setNewPassword("");
                      setConfirmPassword("");
                      push({ type: "security", title: "Password", message: "Password updated successfully" });
                    }}
                  >
                    Set Password
                  </button>
                  <button
                    type="button"
                    className="rounded-xl border border-[rgba(255,59,92,0.4)] px-4 py-2 text-sm text-[#ff3b5c]"
                    onClick={() => {
                      setPasswordHash("");
                      push({ type: "security", title: "Password", message: "Password removed" });
                    }}
                  >
                    Remove Password
                  </button>
                </div>
              </>
            )}
          </div>

          {/* BIOMETRIC SECTION */}
          <div className="mb-6 rounded-xl border border-[rgba(0,212,255,0.2)] bg-[rgba(0,212,255,0.03)] p-4">
            <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider text-[#00d4ff]">Biometric Authentication</h3>
            <SettingRow label="Enable Fingerprint Lock">
              <SettingToggle checked={fingerprintEnabled} onChange={(v) => setFingerprintEnabled(v)} />
            </SettingRow>
            <SettingRow label="Enable Face Lock">
              <SettingToggle checked={faceLockEnabled} onChange={(v) => setFaceLockEnabled(v)} />
            </SettingRow>
          </div>

          {/* SESSION SETTINGS */}
          <div className="mb-6 rounded-xl border border-[rgba(251,191,36,0.2)] bg-[rgba(251,191,36,0.03)] p-4">
            <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider text-[#fbbf24]">Session & Lock Settings</h3>
            <SettingRow label="Session Timeout">
              <SettingSelect value={sessionTimeout} onChange={(v) => setSessionTimeout(v)} options={["15 minutes", "30 minutes", "1 hour", "Never"]} />
            </SettingRow>
            <SettingRow label="Auto-Lock">
              <SettingToggle checked={autoLock} onChange={(v) => setAutoLock(v)} />
            </SettingRow>
            <SettingRow label="Settings Password Lock">
              <SettingToggle checked={s.security.settingsProtected} onChange={(v) => update("security", "settingsProtected", v)} />
            </SettingRow>
            <SettingRow label="Editing Studio Lock">
              <SettingToggle checked={s.security.editingStudioProtected} onChange={(v) => update("security", "editingStudioProtected", v)} />
            </SettingRow>
          </div>

          {/* AUTHENTICATION FLOW SETTINGS */}
          <div className="mb-6 rounded-xl border border-[rgba(0,212,255,0.2)] bg-[rgba(0,212,255,0.03)] p-4">
            <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider text-[#00d4ff]">Authentication Flow</h3>
            <SettingRow label="Require Authentication" description="Force authentication before access">
              <SettingToggle checked={requireAuthentication} onChange={(v) => setRequireAuthentication(v)} />
            </SettingRow>
            <SettingRow label="Allow Skip" description="Allow skipping authentication methods">
              <SettingToggle checked={allowSkip} onChange={(v) => setAllowSkip(v)} />
            </SettingRow>
          </div>

          {/* RECOVERY SECTION */}
          <div className="mb-6 rounded-xl border border-[rgba(168,85,247,0.2)] bg-[rgba(168,85,247,0.03)] p-4">
            <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider text-[#a855f7]">Recovery Options</h3>
            <SettingRow label="Backup Recovery Codes">
              <SettingToggle checked={s.security.backupCodesEnabled} onChange={(v) => update("security", "backupCodesEnabled", v)} />
            </SettingRow>
            <SettingRow label="Recovery Email">
              <SettingInput value={s.security.recoveryEmail} onChange={(v) => update("security", "recoveryEmail", v)} placeholder="recovery@email.com" />
            </SettingRow>
          </div>

          {/* ALERTS SECTION */}
          <div className="mb-6 rounded-xl border border-[rgba(239,68,68,0.2)] bg-[rgba(239,68,68,0.03)] p-4">
            <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider text-[#ef4444]">Security Alerts</h3>
            <SettingRow label="Login Alerts"><SettingToggle checked={s.security.loginAlerts} onChange={(v) => update("security", "loginAlerts", v)} /></SettingRow>
            <SettingRow label="Suspicious Login Alerts"><SettingToggle checked={s.security.suspiciousActivity} onChange={(v) => update("security", "suspiciousActivity", v)} /></SettingRow>
            <SettingRow label="Failed Attempts">
              <span className="text-sm font-semibold text-[#ff3b5c]">{failedAttempts}</span>
            </SettingRow>
          </div>

          {/* AUTHENTICATION LOGS */}
          <div className="mb-6 rounded-xl border border-[rgba(0,170,255,0.2)] bg-[rgba(0,170,255,0.03)] p-4">
            <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider text-[#00aaff]">Authentication Logs</h3>
            {recentActivity.length === 0 ? (
              <p className="text-sm text-[#6d8fa8]">No recent authentication activity</p>
            ) : (
              <div className="space-y-2 max-h-48 overflow-y-auto">
                {recentActivity.slice().reverse().map((log, index) => (
                  <div key={index} className="flex items-center justify-between rounded-lg border border-[rgba(0,170,255,0.15)] bg-[rgba(0,170,255,0.02)] px-3 py-2">
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <span className={`text-xs font-semibold ${log.type === 'success' ? 'text-[#39ff14]' : 'text-[#ff3b5c]'}`}>
                          {log.type === 'success' ? '✓' : '✗'}
                        </span>
                        <span className="text-xs text-white capitalize">{log.type}</span>
                        <span className="text-xs text-gray-400">•</span>
                        <span className="text-xs text-[#7de3ff] capitalize">{log.method}</span>
                      </div>
                      <div className="text-xs text-gray-500 mt-1">
                        {new Date(log.timestamp).toLocaleString()}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* TRUSTED DEVICES */}
          <div className="mb-6 rounded-xl border border-[rgba(0,170,255,0.2)] bg-[rgba(0,170,255,0.03)] p-4">
            <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider text-[#00aaff]">Trusted Devices</h3>
            {trustedDevices.length === 0 ? (
              <p className="text-sm text-[#6d8fa8]">No trusted devices added</p>
            ) : (
              <div className="space-y-2">
                {trustedDevices.map((device) => (
                  <div key={device.id} className="flex items-center justify-between rounded-lg border border-[rgba(0,170,255,0.15)] bg-[rgba(0,170,255,0.02)] px-3 py-2">
                    <span className="text-sm text-white">{device.name}</span>
                    <button
                      type="button"
                      className="rounded-lg px-3 py-1 text-xs text-[#ff3b5c] hover:bg-[rgba(255,59,92,0.1)]"
                      onClick={() => {
                        removeTrustedDevice(device.id);
                        push({ type: "security", title: "Device", message: "Trusted device removed" });
                      }}
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* ENCRYPTION STATUS */}
          <SettingRow label="Encryption Status"><span className="text-sm text-[#39ff14]">{s.security.encryption}</span></SettingRow>
        </>
      );

    case "privacy":
      return (
        <>
          {/* VISIBILITY CONTROLS */}
          <div className="mb-6 rounded-xl border border-[rgba(107,127,255,0.2)] bg-[rgba(107,127,255,0.03)] p-4">
            <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider text-[#6b7fff]">Visibility Controls</h3>
            <SettingRow label="Profile Visibility">
              <SettingSelect value={s.privacy.profileVisibility} onChange={(v) => update("privacy", "profileVisibility", v)} options={["Public", "Friends", "Private"]} />
            </SettingRow>
            <SettingRow label="Activity Visibility">
              <SettingSelect value={s.privacy.activityVisibility} onChange={(v) => update("privacy", "activityVisibility", v)} options={["Everyone", "Contacts", "Only me"]} />
            </SettingRow>
          </div>

          {/* STEALTH & HIDDEN MODE */}
          <div className="mb-6 rounded-xl border border-[rgba(239,68,68,0.2)] bg-[rgba(239,68,68,0.03)] p-4">
            <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider text-[#ef4444]">Stealth & Hidden Mode</h3>
            <SettingRow label="Hidden Owner Mode" description="Hide owner-specific features">
              <SettingToggle checked={hiddenOwnerMode} onChange={(v) => setHiddenOwnerMode(v)} />
            </SettingRow>
            <SettingRow label="Stealth Mode" description="Enable stealth operation">
              <SettingToggle checked={stealthMode} onChange={(v) => setStealthMode(v)} />
            </SettingRow>
            <SettingRow label="Hidden Editing Controls" description="Hide editing tools from public view">
              <SettingToggle checked={s.privacy.hiddenMode} onChange={(v) => update("privacy", "hiddenMode", v)} />
            </SettingRow>
            <SettingRow label="Hidden Admin Tools" description="Hide admin panel from interface">
              <SettingToggle checked={s.privacy.hiddenStatus} onChange={(v) => update("privacy", "hiddenStatus", v)} />
            </SettingRow>
            <SettingRow label="Hidden Triple-Dot Menus" description="Hide context menus">
              <SettingToggle checked={s.privacy.hiddenMode} onChange={(v) => update("privacy", "hiddenMode", v)} />
            </SettingRow>
          </div>

          {/* PRIVATE WORKSPACE */}
          <div className="mb-6 rounded-xl border border-[rgba(168,85,247,0.2)] bg-[rgba(168,85,247,0.03)] p-4">
            <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider text-[#a855f7]">Private Workspace</h3>
            <SettingRow label="Private Workspace Mode" description="Enable private workspace protection">
              <SettingToggle checked={s.privacy.privateWorkspaceMode} onChange={(v) => update("privacy", "privateWorkspaceMode", v)} />
            </SettingRow>
            <SettingRow label="Secure Viewing Mode" description="Enable secure viewing">
              <SettingToggle checked={s.privacy.privateMode} onChange={(v) => update("privacy", "privateMode", v)} />
            </SettingRow>
            <SettingRow label="Hidden Storage Protection" description="Protect hidden storage">
              <SettingToggle checked={s.privacy.dataEncryption} onChange={(v) => update("privacy", "dataEncryption", v)} />
            </SettingRow>
          </div>

          {/* DATA & TRACKING */}
          <div className="mb-6 rounded-xl border border-[rgba(251,191,36,0.2)] bg-[rgba(251,191,36,0.03)] p-4">
            <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider text-[#fbbf24]">Data & Tracking</h3>
            <SettingRow label="Analytics Permissions">
              <SettingToggle checked={s.privacy.analytics} onChange={(v) => update("privacy", "analytics", v)} />
            </SettingRow>
            <SettingRow label="Tracking Controls">
              <SettingToggle checked={s.privacy.tracking} onChange={(v) => update("privacy", "tracking", v)} />
            </SettingRow>
            <SettingRow label="Encrypted Mode">
              <SettingToggle checked={s.privacy.dataEncryption} onChange={(v) => update("privacy", "dataEncryption", v)} />
            </SettingRow>
            <SettingRow label="Cloud Sync">
              <SettingToggle checked={s.privacy.cloudSync} onChange={(v) => update("privacy", "cloudSync", v)} />
            </SettingRow>
            <SettingRow label="Device Authorization">
              <SettingToggle checked={s.privacy.deviceAuthorization} onChange={(v) => update("privacy", "deviceAuthorization", v)} />
            </SettingRow>
          </div>
        </>
      );

    case "workspace":
      return (
        <>
          <SettingRow label="Default View">
            <SettingSelect value={s.workspace.defaultView} onChange={(v) => update("workspace", "defaultView", v)} options={["grid", "list"]} />
          </SettingRow>
          <SettingRow label="File Density">
            <SettingSelect value={s.workspace.fileDensity} onChange={(v) => update("workspace", "fileDensity", v)} options={["compact", "normal", "comfortable"]} />
          </SettingRow>
          <SettingRow label="Table Spacing">
            <SettingSelect value={s.workspace.tableSpacing} onChange={(v) => update("workspace", "tableSpacing", v)} options={["compact", "normal", "relaxed"]} />
          </SettingRow>
          <SettingRow label="Default Sort">
            <SettingSelect value={s.workspace.defaultSort} onChange={(v) => update("workspace", "defaultSort", v)} options={["name", "type", "modified", "size"]} />
          </SettingRow>
          <SettingRow label="Icon Scale"><RangeSlider value={s.workspace.iconScale} onChange={(v) => update("workspace", "iconScale", v)} min={0.8} max={1.4} step={0.1} /></SettingRow>
          {[
            ["autoSave", "Auto-Save"],
            ["hiddenFiles", "Show Hidden Files"],
            ["previewPane", "Preview Pane"],
            ["compactWorkspace", "Compact Workspace"],
            ["workspaceAnimations", "Workspace Animations"],
          ].map(([key, label]) => (
            <SettingRow key={key} label={label}>
              <SettingToggle checked={s.workspace[key]} onChange={(v) => update("workspace", key, v)} />
            </SettingRow>
          ))}
        </>
      );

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
            <span className="text-sm text-[#7de3ff]">{used.toFixed(2)} GB / {s.storage.storageLimitGb} GB</span>
          </SettingRow>
          <div className="mb-6 h-2.5 overflow-hidden rounded-full bg-[rgba(0,191,255,0.1)]">
            <motion.div className="h-full rounded-full bg-gradient-to-r from-[#00bfff] to-[#7de3ff]" style={{ width: `${pct}%` }} />
          </div>
          <SettingRow label="Upload Limit (MB)"><RangeSlider value={s.storage.uploadLimitMb} onChange={(v) => update("storage", "uploadLimitMb", v)} min={100} max={2000} step={50} /></SettingRow>
          <SettingRow label="Trash Auto-Delete (days)"><RangeSlider value={s.storage.trashAutoDeleteDays} onChange={(v) => update("storage", "trashAutoDeleteDays", v)} min={7} max={90} /></SettingRow>
          {Object.entries(s.storage).filter(([k]) => typeof s.storage[k] === "boolean").map(([key, val]) => (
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
          <SettingRow label="Auto Backup"><SettingToggle checked={s.backup.autoBackup} onChange={(v) => update("backup", "autoBackup", v)} /></SettingRow>
          <SettingRow label="Frequency">
            <SettingSelect value={s.backup.frequency} onChange={(v) => update("backup", "frequency", v)} options={["Hourly", "Daily", "Weekly"]} />
          </SettingRow>
          <SettingRow label="Cloud Backup"><SettingToggle checked={s.backup.cloudBackup} onChange={(v) => update("backup", "cloudBackup", v)} /></SettingRow>
          <SettingRow label="Last Backup"><span className="text-sm text-[#7de3ff]">{s.backup.lastBackup}</span></SettingRow>
          <SettingRow label="Restore Points"><span className="text-sm text-[#8ba4b8]">{s.backup.restorePoints} available</span></SettingRow>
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
          <div className="mt-4 space-y-2">
            {listRestorePoints().slice(0, 5).map((p) => (
              <button
                key={p.id}
                type="button"
                className="block w-full rounded-lg border border-[rgba(0,170,255,0.2)] px-3 py-2 text-left text-xs text-[#8ba4b8] hover:bg-[rgba(0,191,255,0.08)]"
                onClick={() => {
                  const payload = restoreSnapshot(p.id);
                  if (payload?.settings) {
                    useSettingsStore.getState().importSettingsJson(JSON.stringify(payload.settings));
                  }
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
            ["Import Settings", () => {
              const j = prompt("Paste settings JSON");
              if (!j) return;
              const r = importSettingsJson(j);
              push(r.ok ? { type: "success", title: "Import", message: "Settings imported" } : { type: "error", title: "Import", message: r.error });
            }],
            ["Export Workspaces", () => exportWorkspacesFile(workspaces)],
            ["Full Backup", () => exportFullFile(workspaces)],
          ].map(([label, action]) => (
            <button key={label} type="button" onClick={action} className="neon-card rounded-xl px-4 py-4 text-left text-sm text-[#7de3ff] hover:border-[#00cfff]">
              {label}
            </button>
          ))}
        </div>
      );

    case "account":
      return (
        <>
          <SettingRow label="Username"><span className="text-sm text-[#e8f4ff]">{user?.username ?? "Guest"}</span></SettingRow>
          <SettingRow label="Email"><span className="text-sm text-[#e8f4ff]">{user?.email ?? "—"}</span></SettingRow>
          <SettingRow label="Plan"><span className="text-sm text-[#39ff14]">{user?.plan ?? "Free"}</span></SettingRow>
          <SettingRow label="Status"><span className="text-sm text-[#00bfff]">{user?.status ?? "Inactive"}</span></SettingRow>
        </>
      );

    case "danger":
      return (
        <>
          <p className="mb-4 text-sm text-[#ff3b5c]/80">Destructive actions cannot be undone easily.</p>
          {[
            { id: "cache", label: "Clear Cache", action: () => { clearAppCache(); push({ type: "success", title: "Cache cleared", message: "Application cache cleared" }); } },
            { id: "backups", label: "Remove All Backups", action: () => {} },
            { id: "settings", label: "Reset All Settings", action: () => setDangerModal("settings") },
            { id: "data", label: "Delete All Data", action: () => setDangerModal("data") },
            { id: "account", label: "Delete Account", action: () => setDangerModal("account") },
          ].map(({ id, label, action }) => (
            <motion.button
              key={id}
              type="button"
              onClick={action}
              className="mb-3 w-full rounded-xl border border-[rgba(255,59,92,0.5)] px-4 py-3.5 text-sm font-medium text-[#ff3b5c] hover:bg-[rgba(255,59,92,0.12)] hover:shadow-[0_0_20px_rgba(255,59,92,0.25)]"
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.98 }}
            >
              {label}
            </motion.button>
          ))}
          <ConfirmDangerModal
            open={!!dangerModal}
            title="Confirm Dangerous Action"
            message="This action may permanently remove data. Proceed only if you are certain."
            onConfirm={() => {
              if (dangerModal === "settings") resetAll();
            }}
            onClose={() => setDangerModal(null)}
          />
        </>
      );

    case "system":
      return (
        <>
          {[
            ["Application Version", "v3.2.1"],
            ["Current Theme", `Neon (${s.appearance.primaryNeon})`],
            ["Animation Engine", s.general.animations ? "Framer Motion (on)" : "Disabled"],
            ["Platform", "Web"],
            ["Browser", typeof navigator !== "undefined" ? navigator.userAgent.split(" ").slice(-2).join(" ") : "—"],
            ["Update Channel", "Stable"],
            ["Memory", typeof performance !== "undefined" && performance.memory ? `${Math.round(performance.memory.usedJSHeapSize / 1048576)} MB used` : "N/A"],
          ].map(([k, v]) => (
            <SettingRow key={k} label={k}><span className="text-sm text-[#8ba4b8]">{v}</span></SettingRow>
          ))}
        </>
      );

    default:
      return <p className="text-[#8ba4b8]">Section not found.</p>;
  }
}
