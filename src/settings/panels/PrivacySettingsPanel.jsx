import { useSecuritySessionStore } from "../../stores/useSecuritySessionStore";
import { useSettingsStore } from "../../stores/useSettingsStore";
import { SettingGroup, SettingRow, SettingSelect, SettingToggle } from "../SettingsPrimitives";

const VISIBILITY = ["Public", "Private", "Only me", "Hidden"];

export default function PrivacySettingsPanel({ s, update }) {
  const p = s.privacy;
  const persistCritical = useSettingsStore((st) => st.persistCriticalDraft);

  const persistPrivacy = (key, value) => {
    update("privacy", key, value);
    persistCritical();
  };
  const authed =
    sessionStorage.getItem("security_authenticated") === "true" ||
    useSecuritySessionStore.getState().isUnlocked("security");

  return (
    <>
      {!authed && (p.hiddenOwnerMode || p.stealthMode) && (
        <p className="mb-4 rounded-lg border border-[rgba(251,191,36,0.35)] bg-[rgba(251,191,36,0.08)] px-3 py-2 text-xs text-[#fbbf24]">
          Stealth and hidden owner controls apply after you authenticate.
        </p>
      )}

      <SettingGroup title="Visibility Engine">
        <SettingRow label="Profile Visibility">
          <SettingSelect
            value={p.profileVisibility}
            onChange={(v) => persistPrivacy("profileVisibility", v)}
            options={VISIBILITY}
          />
        </SettingRow>
        <SettingRow label="Activity Visibility">
          <SettingSelect
            value={p.activityVisibility}
            onChange={(v) => persistPrivacy("activityVisibility", v)}
            options={VISIBILITY}
          />
        </SettingRow>
      </SettingGroup>

      <SettingGroup title="Stealth Architecture" description="Hidden admin & editing surfaces">
        <SettingRow label="Hidden Owner Mode">
          <SettingToggle checked={p.hiddenOwnerMode} onChange={(v) => persistPrivacy("hiddenOwnerMode", v)} />
        </SettingRow>
        <SettingRow label="Stealth Mode">
          <SettingToggle checked={p.stealthMode} onChange={(v) => persistPrivacy("stealthMode", v)} />
        </SettingRow>
        <SettingRow label="Hidden Editing Controls">
          <SettingToggle checked={p.hiddenEditingControls} onChange={(v) => persistPrivacy("hiddenEditingControls", v)} />
        </SettingRow>
        <SettingRow label="Hidden Admin Tools">
          <SettingToggle checked={p.hiddenAdminTools} onChange={(v) => persistPrivacy("hiddenAdminTools", v)} />
        </SettingRow>
        <SettingRow label="Hidden Triple-Dot Menus">
          <SettingToggle checked={p.hiddenTripleDotMenus} onChange={(v) => persistPrivacy("hiddenTripleDotMenus", v)} />
        </SettingRow>
      </SettingGroup>

      <SettingGroup title="Private Workspace">
        <SettingRow label="Private Workspace Mode">
          <SettingToggle checked={p.privateWorkspaceMode} onChange={(v) => persistPrivacy("privateWorkspaceMode", v)} />
        </SettingRow>
        <SettingRow label="Secure Viewing Mode">
          <SettingToggle checked={p.secureViewingMode} onChange={(v) => persistPrivacy("secureViewingMode", v)} />
        </SettingRow>
        <SettingRow label="Hidden Storage Protection">
          <SettingToggle checked={p.hiddenStorageProtection} onChange={(v) => persistPrivacy("hiddenStorageProtection", v)} />
        </SettingRow>
      </SettingGroup>

      <SettingGroup title="Data & Sync">
        <SettingRow label="Encrypted Mode">
          <SettingToggle
            checked={Boolean(p.encryptedMode ?? p.dataEncryption)}
            onChange={(v) => {
              update("privacy", "encryptedMode", v);
              update("privacy", "dataEncryption", v);
              persistCritical();
            }}
          />
        </SettingRow>
        <SettingRow label="Analytics">
          <SettingToggle checked={p.analytics} onChange={(v) => persistPrivacy("analytics", v)} />
        </SettingRow>
        <SettingRow label="Tracking">
          <SettingToggle checked={p.tracking} onChange={(v) => persistPrivacy("tracking", v)} />
        </SettingRow>
        <SettingRow label="Cloud Sync" description="Respects hidden storage when protected">
          <SettingToggle checked={p.cloudSync} onChange={(v) => persistPrivacy("cloudSync", v)} />
        </SettingRow>
        <SettingRow label="Device Authorization">
          <SettingToggle checked={p.deviceAuthorization} onChange={(v) => persistPrivacy("deviceAuthorization", v)} />
        </SettingRow>
      </SettingGroup>
    </>
  );
}
