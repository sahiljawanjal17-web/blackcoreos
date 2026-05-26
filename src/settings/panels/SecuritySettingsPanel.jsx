import { useEffect, useRef, useState } from "react";
import {
  getBiometricSupport,
  generateRecoveryCodes,
  validateMasterPassword,
  hashPassword,
  getEncryptionStatus,
  checkCameraAvailable,
} from "../../engines/securityEngine";
import {
  isLockedOut,
  getLockoutRemainingMs,
  trustCurrentDevice,
  detectCurrentDevice,
} from "../../engines/securityArchitecture";
import { getResolvedAuthChain } from "../../engines/securityPolicy";
import { useSecurityStore } from "../../stores/useSecurityStore";
import { useNotificationStore } from "../../stores/useNotificationStore";
import { useSettingsStore } from "../../stores/useSettingsStore";
import {
  PasswordStrengthMeter,
  SettingGroup,
  SettingInput,
  SettingRow,
  SettingSelect,
  SettingToggle,
} from "../SettingsPrimitives";

export default function SecuritySettingsPanel() {
  const sec = useSettingsStore((s) => s.draft?.security ?? s.settings.security);
  const privacy = useSettingsStore((s) => s.draft?.privacy ?? s.settings.privacy);
  const updateSecurity = useSettingsStore((s) => s.updateSecuritySetting);
  const patchSecurity = useSettingsStore((s) => s.patchSecuritySettings);
  const bio = getBiometricSupport();
  const hasMasterPassword = Boolean(sec.settingsPasswordHash);
  const push = useNotificationStore((st) => st.push);
  const trustedDevices = useSecurityStore((st) => st.trustedDevices);
  const removeTrustedDevice = useSecurityStore((st) => st.removeTrustedDevice);
  const recentActivity = useSecurityStore((st) =>
    st.securityEventLog?.length ? st.securityEventLog : st.recentActivity
  );
  const failedAttempts = useSecurityStore((st) => st.failedAttempts);
  const lockout = isLockedOut();
  const lockoutMs = getLockoutRemainingMs();

  const confirmRef = useRef(null);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [cameraAvailable, setCameraAvailable] = useState(null);
  const [savingPassword, setSavingPassword] = useState(false);
  const [passwordSaved, setPasswordSaved] = useState(false);

  const settingsSnapshot = useSettingsStore((s) => s.settings);
  const authChain = getResolvedAuthChain(settingsSnapshot);
  const enc = getEncryptionStatus(sec, privacy);
  const currentDevice = detectCurrentDevice();

  useEffect(() => {
    checkCameraAvailable().then(setCameraAvailable);
  }, []);

  const handleSetPassword = async () => {
    if (!newPassword.trim()) {
      push({ type: "error", title: "Password", message: "Enter a new password" });
      return;
    }
    if (!confirmPassword.trim()) {
      push({ type: "error", title: "Password", message: "Confirm your password" });
      return;
    }
    if (newPassword !== confirmPassword) {
      push({ type: "error", title: "Password", message: "Passwords do not match" });
      return;
    }
    const errors = validateMasterPassword(newPassword);
    if (errors.length) {
      push({ type: "error", title: "Password", message: errors[0] });
      return;
    }

    setSavingPassword(true);
    try {
      const hash = await hashPassword(newPassword);
      patchSecurity({
        settingsPasswordHash: hash,
        passwordEnabled: true,
        settingsProtected: true,
        requireAuthentication: true,
      });
      setNewPassword("");
      setConfirmPassword("");
      setPasswordSaved(true);
      push({
        type: "security",
        title: "Master Password",
        message: "Protection active — persisted and enforced app-wide",
      });
      setTimeout(() => setPasswordSaved(false), 4000);
    } finally {
      setSavingPassword(false);
    }
  };

  const onNewPasswordKeyDown = (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      confirmRef.current?.focus();
    }
  };

  const onConfirmPasswordKeyDown = (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleSetPassword();
    }
  };

  const handleGenerateCodes = () => {
    const codes = generateRecoveryCodes();
    updateSecurity("recoveryCodes", codes);
    push({ type: "security", title: "Recovery", message: `${codes.length} codes generated` });
  };

  const handleTrustDevice = () => {
    trustCurrentDevice();
    push({ type: "security", title: "Device", message: "This device is now trusted" });
  };

  return (
    <>
      {lockout && (
        <p className="mb-4 rounded-lg border border-[rgba(255,59,92,0.4)] bg-[rgba(255,59,92,0.08)] px-3 py-2 text-xs text-[#ff3b5c]">
          Locked out — try again in {Math.ceil(lockoutMs / 1000)}s
        </p>
      )}

      <SettingGroup title="Master Password" description="Global protection for settings, studio & workspace">
        <SettingRow label="Enable Password Lock">
          <SettingToggle
            checked={Boolean(sec.passwordEnabled ?? sec.settingsPasswordHash)}
            onChange={(v) => {
              if (!v) {
                patchSecurity({
                  passwordEnabled: false,
                  settingsPasswordHash: "",
                  settingsProtected: false,
                  fingerprintEnabled: false,
                  faceUnlock: false,
                  biometric: false,
                });
              } else {
                updateSecurity("passwordEnabled", true);
              }
            }}
          />
        </SettingRow>
        {(sec.passwordEnabled || sec.settingsPasswordHash) && (
          <>
            <SettingRow label="New Password">
              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                onKeyDown={onNewPasswordKeyDown}
                className="min-w-[200px] rounded-xl border border-[rgba(0,170,255,0.25)] bg-[rgba(5,10,25,0.9)] px-3 py-2 text-sm text-[#e8f4ff] outline-none focus:border-[#00bfff]"
              />
            </SettingRow>
            {newPassword && <PasswordStrengthMeter password={newPassword} />}
            <SettingRow label="Confirm">
              <input
                ref={confirmRef}
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                onKeyDown={onConfirmPasswordKeyDown}
                className="min-w-[200px] rounded-xl border border-[rgba(0,170,255,0.25)] bg-[rgba(5,10,25,0.9)] px-3 py-2 text-sm text-[#e8f4ff] outline-none focus:border-[#00bfff]"
              />
            </SettingRow>
            <button
              type="button"
              onClick={handleSetPassword}
              disabled={savingPassword}
              className="mt-2 rounded-xl border border-[rgba(57,255,20,0.4)] px-4 py-2 text-sm text-[#39ff14] disabled:opacity-50"
            >
              {savingPassword ? "Securing…" : passwordSaved ? "✓ Password Secured" : "Set Master Password"}
            </button>
          </>
        )}
      </SettingGroup>

      <SettingGroup
        title="Biometric"
        description={
          bio.fingerprint
            ? "WebAuthn platform authenticator"
            : "Fingerprint Authentication Not Available"
        }
      >
        {!hasMasterPassword && (
          <p className="mb-3 text-xs text-[#fbbf24]">Set a master password before enabling biometric locks.</p>
        )}
        <SettingRow label="Fingerprint Lock">
          <SettingToggle
            checked={Boolean(sec.fingerprintEnabled)}
            disabled={!bio.fingerprint || !hasMasterPassword}
            onChange={(v) => {
              if (v && !hasMasterPassword) {
                push({ type: "error", title: "Fingerprint", message: "Master password required first" });
                return;
              }
              patchSecurity({
                fingerprintEnabled: v,
                biometric: v || Boolean(sec.faceUnlock),
              });
            }}
          />
        </SettingRow>
        {!bio.fingerprint && (
          <p className="text-xs text-[#ff3b5c]">Fingerprint Authentication Not Available</p>
        )}
        <SettingRow label="Face Lock">
          <SettingToggle
            checked={Boolean(sec.faceUnlock)}
            disabled={cameraAvailable === false || !hasMasterPassword}
            onChange={(v) => {
              if (v && !hasMasterPassword) {
                push({ type: "error", title: "Face Lock", message: "Master password required first" });
                return;
              }
              if (cameraAvailable === false) {
                push({ type: "error", title: "Face Lock", message: "No camera detected on this device" });
                return;
              }
              patchSecurity({
                faceUnlock: v,
                biometric: v || Boolean(sec.fingerprintEnabled),
              });
            }}
          />
        </SettingRow>
        {cameraAvailable === false && (
          <p className="text-xs text-[#ff3b5c]">Camera unavailable — face lock cannot be enabled.</p>
        )}
      </SettingGroup>

      <SettingGroup title="Auth Chain" description="Only enabled methods appear in unlock flow">
        <SettingRow label="Active Chain">
          <span className="text-xs text-[#7de3ff]">
            {authChain.length ? authChain.join(" → ") : "No methods — set master password"}
          </span>
        </SettingRow>
        <SettingRow label="Require Authentication">
          <SettingToggle
            checked={Boolean(sec.requireAuthentication)}
            onChange={(v) => {
              patchSecurity({
                requireAuthentication: v,
                allowSkip: v ? false : sec.allowSkip,
              });
            }}
          />
        </SettingRow>
        <SettingRow label="Allow Skip" description="Disabled when auth is required">
          <SettingToggle
            checked={Boolean(sec.allowSkip)}
            disabled={Boolean(sec.requireAuthentication)}
            onChange={(v) => updateSecurity("allowSkip", v)}
          />
        </SettingRow>
      </SettingGroup>

      <SettingGroup title="Session & Locks">
        <SettingRow label="Session Timeout">
          <SettingSelect
            value={sec.sessionTimeout}
            onChange={(v) => updateSecurity("sessionTimeout", v)}
            options={["1 minute", "5 minutes", "15 minutes", "30 minutes", "1 hour", "Never"]}
          />
        </SettingRow>
        <SettingRow label="Auto-Lock">
          <SettingToggle
            checked={Boolean(sec.autoLock)}
            onChange={(v) => updateSecurity("autoLock", v)}
          />
        </SettingRow>
        <SettingRow label="Settings Password Lock" description="Blocks entire Settings until unlock">
          <SettingToggle
            checked={Boolean(sec.settingsProtected)}
            disabled={!hasMasterPassword}
            onChange={(v) => {
              if (v && !hasMasterPassword) {
                push({ type: "error", title: "Settings Lock", message: "Set master password first" });
                return;
              }
              updateSecurity("settingsProtected", v);
            }}
          />
        </SettingRow>
        <SettingRow label="Editing Studio Lock">
          <SettingToggle
            checked={Boolean(sec.editingStudioProtected)}
            onChange={(v) => updateSecurity("editingStudioProtected", v)}
          />
        </SettingRow>
      </SettingGroup>

      <SettingGroup title="Recovery">
        <SettingRow label="Recovery Codes">
          <SettingToggle
            checked={Boolean(sec.backupCodesEnabled)}
            onChange={(v) => updateSecurity("backupCodesEnabled", v)}
          />
        </SettingRow>
        {sec.backupCodesEnabled && (
          <button type="button" onClick={handleGenerateCodes} className="mb-3 text-xs text-[#a855f7] hover:underline">
            Generate new recovery codes
          </button>
        )}
        {sec.recoveryCodes?.length > 0 && (
          <div className="mb-3 rounded-lg border border-[rgba(168,85,247,0.2)] p-2 font-mono text-[10px] text-[#c8ecff]">
            {sec.recoveryCodes.slice(0, 3).map((c) => (
              <div key={c}>{c}</div>
            ))}
            <div className="text-[#6d8fa8]">+{sec.recoveryCodes.length - 3} more (saved)</div>
          </div>
        )}
        <SettingRow label="Recovery Email">
          <SettingInput
            value={sec.recoveryEmail}
            onChange={(v) => updateSecurity("recoveryEmail", v)}
          />
        </SettingRow>
      </SettingGroup>

      <SettingGroup title="Alerts & Encryption">
        <SettingRow label="Login Alerts">
          <SettingToggle checked={Boolean(sec.loginAlerts)} onChange={(v) => updateSecurity("loginAlerts", v)} />
        </SettingRow>
        <SettingRow label="Suspicious Activity">
          <SettingToggle
            checked={Boolean(sec.suspiciousActivity)}
            onChange={(v) => updateSecurity("suspiciousActivity", v)}
          />
        </SettingRow>
        <SettingRow label="Failed Attempts">
          <span className="text-sm font-semibold text-[#ff3b5c]">{failedAttempts}</span>
        </SettingRow>
        <SettingRow label="Encryption">
          <SettingToggle
            checked={sec.encryptionEnabled !== false}
            onChange={(v) => updateSecurity("encryptionEnabled", v)}
          />
        </SettingRow>
        <SettingRow label="Encryption Status">
          <span className="text-sm text-[#39ff14]">{enc.label}</span>
        </SettingRow>
      </SettingGroup>

      <SettingGroup title="Authentication Logs">
        {recentActivity.length === 0 ? (
          <p className="text-sm text-[#6d8fa8]">No events yet</p>
        ) : (
          <div className="max-h-48 space-y-2 overflow-y-auto">
            {recentActivity.slice(0, 12).map((log) => (
              <div
                key={log.id ?? log.timestamp}
                className="rounded-lg border border-[rgba(0,170,255,0.15)] px-3 py-2 text-xs"
              >
                <span className={log.type === "success" ? "text-[#39ff14]" : "text-[#ff3b5c]"}>
                  {log.message ?? log.type}
                </span>
                <div className="text-[#6d8fa8]">
                  {new Date(log.at ?? log.timestamp).toLocaleString()}
                </div>
              </div>
            ))}
          </div>
        )}
      </SettingGroup>

      <SettingGroup title="Trusted Devices">
        <div className="mb-3 rounded-lg border border-[rgba(0,170,255,0.15)] px-3 py-2 text-xs text-[#8ba4b8]">
          <span className="text-[#7de3ff]">{currentDevice.label}</span>
          <span className="mx-2">·</span>
          <span className="text-[#39ff14]">Current Device</span>
        </div>
        <button
          type="button"
          onClick={handleTrustDevice}
          className="mb-4 rounded-lg border border-[rgba(0,191,255,0.35)] px-4 py-2 text-xs text-[#7de3ff]"
        >
          Trust This Device
        </button>
        {trustedDevices.length === 0 ? (
          <p className="text-sm text-[#6d8fa8]">No other trusted devices</p>
        ) : (
          trustedDevices.map((d) => (
            <div
              key={d.id}
              className="mb-2 flex items-center justify-between rounded-lg border border-[rgba(0,170,255,0.15)] px-3 py-2"
            >
              <div>
                <span className="text-sm text-white">{d.name}</span>
                {d.current && (
                  <span className="ml-2 text-[10px] text-[#39ff14]">Current</span>
                )}
              </div>
              <button
                type="button"
                className="text-xs text-[#ff3b5c]"
                onClick={() => removeTrustedDevice(d.id)}
              >
                Revoke
              </button>
            </div>
          ))
        )}
      </SettingGroup>
    </>
  );
}
