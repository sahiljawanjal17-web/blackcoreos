import { useEffect, useState } from "react";
import { useAccountStore } from "../../stores/useAccountStore";
import { useNotificationStore } from "../../stores/useNotificationStore";
import AccountFloatingBar from "../components/AccountFloatingBar";
import AccountToggle from "../components/AccountToggle";

const notificationItems = [
  { key: "emailNotifications", label: "Email Notifications", desc: "Receive email updates" },
  { key: "pushNotifications", label: "Push Notifications", desc: "Receive push notifications" },
  { key: "securityAlerts", label: "Security Alerts", desc: "Get notified about security events" },
  { key: "activityDigest", label: "Activity Digest", desc: "Weekly activity summary", requiresPush: true },
];

export default function NotificationsSection() {
  const initNotificationsDraft = useAccountStore((s) => s.initNotificationsDraft);
  const notificationsDraft = useAccountStore((s) => s.notificationsDraft);
  const notifications = useAccountStore((s) => s.notifications);
  const updateNotificationsDraft = useAccountStore((s) => s.updateNotificationsDraft);
  const isNotificationsDirty = useAccountStore((s) => s.isNotificationsDirty);
  const resetNotificationsDraft = useAccountStore((s) => s.resetNotificationsDraft);
  const saveNotifications = useAccountStore((s) => s.saveNotifications);
  const pushToast = useNotificationStore((s) => s.push);
  const [saving, setSaving] = useState(false);

  const draft = notificationsDraft ?? notifications;
  const pushOff = !draft.pushNotifications;

  useEffect(() => {
    initNotificationsDraft();
  }, [initNotificationsDraft]);

  const handleSave = async () => {
    setSaving(true);
    await new Promise((r) => setTimeout(r, 300));
    saveNotifications();
    setSaving(false);
    pushToast({ type: "success", title: "Notifications", message: "Notification settings saved" });
  };

  return (
    <>
      <div className="space-y-6">
        <div className="glass-panel rounded-2xl border border-[rgba(0,191,255,0.35)] bg-[rgba(5,8,22,0.6)] p-6 shadow-[0_0_40px_rgba(0,191,255,0.15)]">
          <h2 className="mb-4 text-lg font-bold text-[#00bfff]">Email & Notifications</h2>
          <div className="space-y-4">
            {notificationItems.map((item) => {
              const disabled = item.requiresPush && pushOff;
              return (
                <div
                  key={item.key}
                  className={`flex items-center justify-between rounded-xl border border-[rgba(0,191,255,0.25)] bg-[rgba(5,8,22,0.5)] p-4 ${
                    disabled ? "opacity-50" : ""
                  }`}
                >
                  <div>
                    <p className="text-sm font-medium text-white">{item.label}</p>
                    <p className="text-xs text-[#6d8fa8]">
                      {disabled ? "Enable push notifications first" : item.desc}
                    </p>
                  </div>
                  <AccountToggle
                    enabled={!!draft[item.key]}
                    disabled={disabled}
                    onChange={(v) => updateNotificationsDraft(item.key, v)}
                  />
                </div>
              );
            })}
          </div>
        </div>
      </div>
      <AccountFloatingBar
        visible={isNotificationsDirty()}
        saving={saving}
        onSave={handleSave}
        onDiscard={resetNotificationsDraft}
      />
    </>
  );
}
