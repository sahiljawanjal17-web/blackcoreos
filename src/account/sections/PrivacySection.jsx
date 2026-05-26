import { useEffect, useState } from "react";
import { useAccountStore } from "../../stores/useAccountStore";
import { useNotificationStore } from "../../stores/useNotificationStore";
import AccountFloatingBar from "../components/AccountFloatingBar";
import AccountToggle from "../components/AccountToggle";

const privacyItems = [
  { key: "privateMode", label: "Private Mode", desc: "Hide your profile from others" },
  { key: "hideOnlineStatus", label: "Hide Online Status", desc: "Don't show when you're online" },
  { key: "hideActivity", label: "Hide Activity", desc: "Hide your recent activity" },
  { key: "blockSearchEngines", label: "Block Search Engines", desc: "Prevent search engines from indexing" },
];

export default function PrivacySection() {
  const initPrivacyDraft = useAccountStore((s) => s.initPrivacyDraft);
  const privacyDraft = useAccountStore((s) => s.privacyDraft);
  const privacy = useAccountStore((s) => s.privacy);
  const updatePrivacyDraft = useAccountStore((s) => s.updatePrivacyDraft);
  const isPrivacyDirty = useAccountStore((s) => s.isPrivacyDirty);
  const resetPrivacyDraft = useAccountStore((s) => s.resetPrivacyDraft);
  const savePrivacy = useAccountStore((s) => s.savePrivacy);
  const pushToast = useNotificationStore((s) => s.push);
  const [saving, setSaving] = useState(false);

  const draft = privacyDraft ?? privacy;

  useEffect(() => {
    initPrivacyDraft();
  }, [initPrivacyDraft]);

  useEffect(() => {
    const root = document.documentElement;
    if (draft.privateMode) root.classList.add("private-mode");
    else root.classList.remove("private-mode");
  }, [draft.privateMode]);

  const handleSave = async () => {
    setSaving(true);
    await new Promise((r) => setTimeout(r, 300));
    savePrivacy();
    setSaving(false);
    pushToast({ type: "success", title: "Privacy", message: "Privacy settings saved" });
  };

  return (
    <>
      <div className="space-y-6">
        <div className="glass-panel rounded-2xl border border-[rgba(0,191,255,0.35)] bg-[rgba(5,8,22,0.6)] p-6 shadow-[0_0_40px_rgba(0,191,255,0.15)]">
          <h2 className="mb-4 text-lg font-bold text-[#00bfff]">Privacy Settings</h2>
          <div className="space-y-4">
            {privacyItems.map((item) => (
              <div
                key={item.key}
                className="flex items-center justify-between rounded-xl border border-[rgba(0,191,255,0.25)] bg-[rgba(5,8,22,0.5)] p-4"
              >
                <div>
                  <p className="text-sm font-medium text-white">{item.label}</p>
                  <p className="text-xs text-[#6d8fa8]">{item.desc}</p>
                </div>
                <AccountToggle
                  enabled={!!draft[item.key]}
                  onChange={(v) => updatePrivacyDraft(item.key, v)}
                />
              </div>
            ))}
          </div>
        </div>
      </div>
      <AccountFloatingBar
        visible={isPrivacyDirty()}
        saving={saving}
        onSave={handleSave}
        onDiscard={resetPrivacyDraft}
      />
    </>
  );
}
