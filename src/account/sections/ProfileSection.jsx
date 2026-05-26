import { motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import {
  HiOutlineUser,
  HiOutlineCamera,
  HiOutlineArrowUpTray,
  HiOutlineCheckCircle,
  HiOutlineStar,
  HiOutlineEnvelope,
  HiOutlinePhone,
  HiOutlineMapPin,
  HiOutlineBuildingOffice2,
  HiOutlineCloud,
  HiOutlineCodeBracket,
  HiOutlineIdentification,
  HiOutlineCalendar,
  HiOutlineGlobeAlt,
  HiOutlineLink,
  HiOutlineKey,
  HiOutlineShieldCheck,
  HiOutlineDevicePhoneMobile,
  HiOutlineLockClosed,
  HiOutlineTrash,
} from "react-icons/hi2";
import { useAccountStore } from "../../stores/useAccountStore";
import { useNotificationStore } from "../../stores/useNotificationStore";
import { useWorkspaceStore } from "../../stores/useWorkspaceStore";
import { validateProfile } from "../accountValidation";
import AccountActionBar from "../components/AccountActionBar";
import { readImageFile } from "../useImageUpload";

const profileFields = [
  { key: "username", label: "Username", icon: HiOutlineIdentification },
  { key: "firstName", label: "First Name", icon: HiOutlineUser },
  { key: "lastName", label: "Last Name", icon: HiOutlineUser },
  { key: "displayName", label: "Display Name", icon: HiOutlineUser },
  { key: "email", label: "Email", icon: HiOutlineEnvelope },
  { key: "phone", label: "Phone", icon: HiOutlinePhone },
  { key: "bio", label: "Bio", icon: HiOutlineCodeBracket },
  { key: "dateOfBirth", label: "Date of Birth", icon: HiOutlineCalendar },
  { key: "gender", label: "Gender", icon: HiOutlineUser },
  { key: "country", label: "Country", icon: HiOutlineGlobeAlt },
  { key: "language", label: "Language", icon: HiOutlineGlobeAlt },
  { key: "website", label: "Website", icon: HiOutlineLink },
];

const quickNav = [
  { id: "security", label: "Change Password", icon: HiOutlineKey, color: "#ff6b6b" },
  { id: "security", label: "Enable 2FA", icon: HiOutlineShieldCheck, color: "#39ff14" },
  { id: "devices", label: "Manage Devices", icon: HiOutlineDevicePhoneMobile, color: "#aa3bff" },
  { id: "privacy", label: "Privacy Controls", icon: HiOutlineLockClosed, color: "#ff6b6b" },
  { id: "backup", label: "Export Data", icon: HiOutlineCloud, color: "#00bfff" },
  { id: "delete", label: "Delete Account", icon: HiOutlineTrash, color: "#ff4444" },
];

export default function ProfileSection({ onNavigate }) {
  const initProfileDraft = useAccountStore((s) => s.initProfileDraft);
  const profileDraft = useAccountStore((s) => s.profileDraft);
  const profile = useAccountStore((s) => s.profile);
  const updateProfileDraft = useAccountStore((s) => s.updateProfileDraft);
  const isProfileDirty = useAccountStore((s) => s.isProfileDirty);
  const resetProfileDraft = useAccountStore((s) => s.resetProfileDraft);
  const saveProfile = useAccountStore((s) => s.saveProfile);
  const setProfileImage = useAccountStore((s) => s.setProfileImage);
  const pushToast = useNotificationStore((s) => s.push);
  const workspaceCount = useWorkspaceStore((s) => Object.keys(s.workspaces).length);

  const draft = profileDraft ?? profile;
  const dirty = isProfileDirty();
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState({});
  const photoRef = useRef(null);
  const coverRef = useRef(null);

  useEffect(() => {
    initProfileDraft();
  }, [initProfileDraft]);

  const displayName =
    draft.displayName?.trim() ||
    [draft.firstName, draft.lastName].filter(Boolean).join(" ") ||
    draft.username?.trim() ||
    "";

  const handleSave = async () => {
    const validation = validateProfile(draft);
    setErrors(validation);
    if (Object.keys(validation).length) {
      pushToast({ type: "error", title: "Profile", message: "Fix validation errors" });
      return;
    }
    setSaving(true);
    await new Promise((r) => setTimeout(r, 400));
    await saveProfile();
    setSaving(false);
    pushToast({
      type: "success",
      title: "Profile",
      message: "Profile Updated Successfully",
    });
  };

  const handleImage = async (file, field) => {
    try {
      const dataUrl = await readImageFile(file);
      setProfileImage(dataUrl, field);
    } catch (e) {
      pushToast({ type: "error", title: "Image", message: e.message });
    }
  };

  const statValue = (v) => (v === 0 || v ? String(v) : "—");

  return (
    <div className="space-y-6">
      <div
        className="glass-panel relative overflow-hidden rounded-2xl border border-[rgba(0,191,255,0.35)] bg-[rgba(5,8,22,0.6)] p-6 shadow-[0_0_40px_rgba(0,191,255,0.15)]"
        style={
          draft.coverPhoto
            ? {
                backgroundImage: `linear-gradient(rgba(5,8,22,0.75), rgba(5,8,22,0.9)), url(${draft.coverPhoto})`,
                backgroundSize: "cover",
                backgroundPosition: "center",
              }
            : undefined
        }
      >
        <div className="flex items-start gap-6">
          <div className="relative">
            <div className="flex h-24 w-24 items-center justify-center overflow-hidden rounded-full border-2 border-[rgba(0,191,255,0.5)] bg-[rgba(0,191,255,0.1)] shadow-[0_0_20px_rgba(0,191,255,0.3)]">
              {draft.profilePhoto ? (
                <img src={draft.profilePhoto} alt="" className="h-full w-full object-cover" />
              ) : (
                <HiOutlineUser className="h-12 w-12 text-[#00bfff]" />
              )}
            </div>
            <input
              ref={photoRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) handleImage(f, "profilePhoto");
                e.target.value = "";
              }}
            />
            <motion.button
              type="button"
              onClick={() => photoRef.current?.click()}
              className="absolute -bottom-2 -right-2 flex h-8 w-8 items-center justify-center rounded-full border border-[rgba(0,191,255,0.5)] bg-[rgba(0,191,255,0.2)] text-[#00bfff] shadow-[0_0_15px_rgba(0,191,255,0.4)]"
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
            >
              <HiOutlineCamera className="h-4 w-4" />
            </motion.button>
            {draft.profilePhoto && (
              <button
                type="button"
                onClick={() => setProfileImage("", "profilePhoto")}
                className="absolute -top-1 -left-1 rounded-full bg-[rgba(255,68,68,0.2)] px-1.5 text-[10px] text-[#ff4444]"
              >
                ×
              </button>
            )}
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-bold text-white">
                {displayName || (
                  <span className="text-[#6d8fa8] font-normal">No display name</span>
                )}
              </h1>
              {displayName && (
                <span className="flex items-center gap-1 rounded-full border border-[rgba(255,215,0,0.5)] bg-[rgba(255,215,0,0.1)] px-2 py-0.5 text-xs font-semibold text-[#ffd700]">
                  <HiOutlineStar className="h-3 w-3" />
                  Member
                </span>
              )}
              {draft.email && (
                <HiOutlineCheckCircle className="h-5 w-5 text-[#39ff14]" title="Verified" />
              )}
            </div>
            <p className="mt-1 text-sm text-[#6d8fa8]">
              {draft.bio?.trim() || "—"}
            </p>
            <div className="mt-3 flex flex-wrap gap-4 text-xs text-[#8ba4b8]">
              <span className="flex items-center gap-1">
                <HiOutlineEnvelope className="h-4 w-4" />
                {draft.email?.trim() || "—"}
              </span>
              <span className="flex items-center gap-1">
                <HiOutlinePhone className="h-4 w-4" />
                {draft.phone?.trim() || "—"}
              </span>
              <span className="flex items-center gap-1">
                <HiOutlineMapPin className="h-4 w-4" />
                {draft.country?.trim() || "—"}
              </span>
            </div>
          </div>
          <div className="flex gap-2">
            <input
              ref={coverRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) handleImage(f, "coverPhoto");
                e.target.value = "";
              }}
            />
            <motion.button
              type="button"
              onClick={() => coverRef.current?.click()}
              className="flex items-center gap-2 rounded-xl border border-[rgba(0,191,255,0.35)] bg-[rgba(0,191,255,0.06)] px-4 py-2 text-sm font-semibold text-[#7de3ff]"
              whileHover={{ boxShadow: "0 0 28px rgba(0,191,255,0.35)" }}
              whileTap={{ scale: 0.97 }}
            >
              <HiOutlineArrowUpTray className="h-4 w-4" />
              {draft.coverPhoto ? "Replace Cover" : "Upload Cover"}
            </motion.button>
            {draft.coverPhoto && (
              <motion.button
                type="button"
                onClick={() => setProfileImage("", "coverPhoto")}
                className="rounded-xl border border-[rgba(255,68,68,0.35)] px-3 py-2 text-xs text-[#ff4444]"
                whileTap={{ scale: 0.97 }}
              >
                Remove
              </motion.button>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
        {[
          { label: "Workspaces", value: statValue(workspaceCount), icon: HiOutlineBuildingOffice2, color: "#00bfff" },
          { label: "Storage Used", value: "—", icon: HiOutlineCloud, color: "#39ff14" },
          { label: "Projects", value: "—", icon: HiOutlineCodeBracket, color: "#aa3bff" },
          { label: "Account Status", value: displayName ? "Active" : "—", icon: HiOutlineCheckCircle, color: "#00bfff" },
        ].map((stat, index) => {
          const Icon = stat.icon;
          return (
            <motion.div
              key={index}
              className="glass-panel rounded-xl border border-[rgba(0,191,255,0.25)] bg-[rgba(5,8,22,0.5)] p-4 shadow-[0_0_20px_rgba(0,191,255,0.1)]"
              whileHover={{ scale: 1.02, boxShadow: "0 0 30px rgba(0,191,255,0.2)" }}
            >
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-[rgba(0,191,255,0.3)] bg-[rgba(0,191,255,0.1)]">
                  <Icon className="h-5 w-5" style={{ color: stat.color }} />
                </div>
                <div>
                  <p className="text-xs text-[#6d8fa8]">{stat.label}</p>
                  <p className="text-lg font-bold text-white">{stat.value}</p>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      <div className="glass-panel rounded-2xl border border-[rgba(0,191,255,0.35)] bg-[rgba(5,8,22,0.6)] p-6 shadow-[0_0_40px_rgba(0,191,255,0.15)]">
        <h2 className="mb-4 text-lg font-bold text-[#00bfff]">Personal Information</h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {profileFields.map((field) => {
            const Icon = field.icon;
            return (
              <div key={field.key} className="space-y-1">
                <label className="flex items-center gap-2 text-xs text-[#6d8fa8]">
                  <Icon className="h-3 w-3" />
                  {field.label}
                  {(field.key === "username" || field.key === "email") && (
                    <span className="text-[#ff6b6b]">*</span>
                  )}
                </label>
                <input
                  type="text"
                  value={draft[field.key] ?? ""}
                  placeholder=""
                  onChange={(e) => updateProfileDraft({ [field.key]: e.target.value })}
                  className={`w-full rounded-lg border bg-[rgba(5,8,22,0.5)] px-3 py-2 text-sm text-white transition-all focus:border-[rgba(0,191,255,0.5)] focus:shadow-[0_0_20px_rgba(0,191,255,0.2)] focus:outline-none ${
                    errors[field.key]
                      ? "border-[rgba(255,68,68,0.5)]"
                      : "border-[rgba(0,191,255,0.25)]"
                  }`}
                />
                {errors[field.key] && (
                  <p className="text-xs text-[#ff4444]">{errors[field.key]}</p>
                )}
              </div>
            );
          })}
        </div>
        <AccountActionBar
          sticky
          dirty={dirty}
          saving={saving}
          onSave={handleSave}
          onReset={resetProfileDraft}
        />
      </div>

      <div className="glass-panel rounded-2xl border border-[rgba(0,191,255,0.35)] bg-[rgba(5,8,22,0.6)] p-6 shadow-[0_0_40px_rgba(0,191,255,0.15)]">
        <h2 className="mb-4 text-lg font-bold text-[#00bfff]">Quick Actions</h2>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          {quickNav.map((action, index) => {
            const Icon = action.icon;
            return (
              <motion.button
                key={`${action.id}-${index}`}
                type="button"
                onClick={() => onNavigate?.(action.id)}
                className="flex items-center gap-3 rounded-xl border border-[rgba(0,191,255,0.25)] bg-[rgba(5,8,22,0.5)] px-4 py-3 text-left text-sm font-medium text-[#8ba4b8] transition-all hover:border-[rgba(0,191,255,0.5)] hover:bg-[rgba(0,191,255,0.1)] hover:text-[#7de3ff]"
                whileHover={{ scale: 1.02, boxShadow: "0 0 20px rgba(0,191,255,0.2)" }}
                whileTap={{ scale: 0.98 }}
              >
                <Icon className="h-5 w-5" style={{ color: action.color }} />
                <span>{action.label}</span>
              </motion.button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
