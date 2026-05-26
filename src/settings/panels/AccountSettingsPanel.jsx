import { useEffect, useState } from "react";
import { useAuthStore } from "../../stores/useAuthStore";
import { useAccountStore } from "../../stores/useAccountStore";
import { useNotificationStore } from "../../stores/useNotificationStore";
import { SettingGroup, SettingInput, SettingRow, SettingSelect } from "../SettingsPrimitives";

const STATUSES = ["Active", "Offline", "Secure Mode", "Recovery Mode", "Locked", "Syncing"];
const PLANS = ["Free", "Developer", "Premium", "Enterprise"];

function validateUsername(name) {
  if (!name?.trim()) return "Username required";
  if (!/^[a-zA-Z0-9_]{3,24}$/.test(name.trim())) return "3–24 chars, letters, numbers, underscore";
  return null;
}

function detectCurrentSession() {
  const ua = navigator.userAgent;
  const os = ua.includes("Win") ? "Windows" : ua.includes("Mac") ? "macOS" : "Device";
  const browser = ua.includes("Chrome") ? "Chrome" : ua.includes("Firefox") ? "Firefox" : "Browser";
  return {
    id: "current",
    device: `${os} • ${browser}`,
    ip: "Local session",
    lastActive: new Date().toISOString(),
    current: true,
  };
}

export default function AccountSettingsPanel() {
  const { user, updateProfile, sessions, securityLogs, addSecurityLog } = useAuthStore();
  const profile = useAccountStore((s) => s.profile);
  const initProfileDraft = useAccountStore((s) => s.initProfileDraft);
  const updateProfileDraft = useAccountStore((s) => s.updateProfileDraft);
  const saveProfile = useAccountStore((s) => s.saveProfile);
  const push = useNotificationStore((s) => s.push);

  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState("Active");
  const [plan, setPlan] = useState("Premium");
  const [avatar, setAvatar] = useState("");
  const [tagline, setTagline] = useState("");
  const [saving, setSaving] = useState(false);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    initProfileDraft();
    const u = useAuthStore.getState().user;
    const p = useAccountStore.getState().profile;
    setUsername(u?.username ?? p.username ?? "");
    setEmail(u?.email ?? p.email ?? "");
    setStatus(u?.status ?? "Active");
    setPlan(u?.plan ?? "Premium");
    setAvatar(u?.avatar ?? p.profilePhoto ?? "");
    setTagline(u?.developerTag ?? p.bio ?? "");
    setLoaded(true);
  }, [initProfileDraft]);

  const handleSave = async () => {
    const err = validateUsername(username);
    if (err) {
      push({ type: "error", title: "Account", message: err });
      return;
    }
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      push({ type: "error", title: "Account", message: "Enter a valid email address" });
      return;
    }

    setSaving(true);
    try {
      const taken = localStorage.getItem(`devcloud_username_${username.trim().toLowerCase()}`);
      if (taken && taken !== user?.id && user?.id) {
        push({ type: "error", title: "Account", message: "Username already taken" });
        return;
      }
      const userId = user?.id ?? crypto.randomUUID();
      if (user?.id) {
        localStorage.setItem(`devcloud_username_${username.trim().toLowerCase()}`, userId);
      }

      updateProfile({
        id: userId,
        username: username.trim(),
        email: email.trim(),
        status,
        plan,
        avatar,
        developerTag: tagline,
      });
      updateProfileDraft({
        username: username.trim(),
        email: email.trim(),
        bio: tagline,
        profilePhoto: avatar,
        displayName: username.trim(),
      });
      await saveProfile();
      addSecurityLog("Identity saved to local storage");
      push({ type: "success", title: "Account", message: "Identity updated and persisted" });
    } finally {
      setSaving(false);
    }
  };

  const activeSessions = sessions?.length ? sessions : [detectCurrentSession()];

  if (!loaded) {
    return <p className="text-sm text-[#6d8fa8]">Loading account…</p>;
  }

  return (
    <>
      <SettingGroup title="Master Identity" description="Connected to workspace ownership & security">
        <SettingRow label="Username">
          <SettingInput value={username} onChange={setUsername} />
        </SettingRow>
        <SettingRow label="Email">
          <SettingInput value={email} onChange={setEmail} />
        </SettingRow>
        <SettingRow label="Developer Tagline">
          <SettingInput value={tagline} onChange={setTagline} />
        </SettingRow>
        <SettingRow label="Avatar URL">
          <SettingInput value={avatar} onChange={setAvatar} placeholder="https://… or data URL" />
        </SettingRow>
        <SettingRow label="Plan">
          <SettingSelect value={plan} onChange={setPlan} options={PLANS} />
        </SettingRow>
        <SettingRow label="Status">
          <SettingSelect value={status} onChange={setStatus} options={STATUSES} />
        </SettingRow>
        <button
          type="button"
          onClick={handleSave}
          disabled={saving}
          className="mt-2 rounded-xl border border-[rgba(0,191,255,0.35)] px-4 py-2 text-sm text-[#7de3ff] disabled:opacity-50"
        >
          {saving ? "Saving…" : "Save Identity"}
        </button>
      </SettingGroup>

      <SettingGroup title="Sessions">
        {activeSessions.map((sess) => (
          <div
            key={sess.id}
            className="mb-2 rounded-lg border border-[rgba(0,170,255,0.15)] px-3 py-2 text-xs text-[#8ba4b8]"
          >
            <span className="text-[#7de3ff]">{sess.device}</span>
            <span className="mx-2">·</span>
            {sess.current ? (
              <span className="text-[#39ff14]">Current session</span>
            ) : (
              <span>Remote — {new Date(sess.lastActive).toLocaleString()}</span>
            )}
          </div>
        ))}
      </SettingGroup>

      <SettingGroup title="Account Security Log">
        {securityLogs?.length ? (
          securityLogs.slice(0, 8).map((log, i) => (
            <div key={i} className="text-xs text-[#6d8fa8]">
              {log.action} — {new Date(log.at).toLocaleString()}
            </div>
          ))
        ) : (
          <p className="text-sm text-[#6d8fa8]">No account events yet</p>
        )}
      </SettingGroup>
    </>
  );
}
