/**
 * =============================================================================
 * sections/PrivacySettings.jsx  (v1.0.0 — Underwater Privacy Panel)
 * =============================================================================
 * Allows the user to control profile visibility, online status, and activity
 * sharing within the Settings page. Every change is saved immediately (no
 * debounce) and announced by the GreatSageOrb. The UI uses glass‑morphism
 * cards, a styled dropdown, the reusable ToggleSwitch component, and subtle
 * bubble animations on focus.
 *
 * सेटिंग पेज के अंदर उपयोगकर्ता को प्रोफ़ाइल दृश्यता, ऑनलाइन स्थिति और
 * गतिविधि साझाकरण नियंत्रित करने देता है। हर बदलाव तुरंत सेव होता है और
 * GreatSageOrb द्वारा सूचित किया जाता है। UI में ग्लास‑मॉर्फ़िज़्म कार्ड,
 * स्टाइल्ड ड्रॉपडाउन, पुन: प्रयोज्य ToggleSwitch और फ़ोकस पर बुलबुला
 * एनिमेशन का उपयोग किया गया है।
 *
 * Features (विशेषताएँ):
 *   - Profile Visibility dropdown (Everyone / Members Only / Only Me)
 *   - Show Online Status toggle
 *   - Allow Activity Sharing toggle
 *   - All changes save immediately via onSaveImmediate (saveNow)
 *   - GreatSageOrb integration – speaks each successful save
 *   - Accessible: proper labels, keyboard support for select and toggles
 *
 * Usage (उपयोग):
 *   <PrivacySettings
 *     privacyData={userPrivacy}
 *     onSaveImmediate={saveNow}
 *   />
 *
 * Author (लेखक)     : Senior Full‑Stack Developer (AI)
 * Created (निर्मित) : 2026-06-05
 * Version (संस्करण)  : 1.0.0
 * =============================================================================
 */

import React, { useState, useEffect, useCallback } from 'react';
import ToggleSwitch from '../shared/ToggleSwitch';

// -----------------------------------------------------------------------------
// 1. Bubble focus animation (same as ProfileSettings)
// -----------------------------------------------------------------------------
// Inject the bubble keyframes once. Even though other modules may also inject
// them, duplicate style elements are harmless.
const BUBBLE_STYLES = `
  .input-bubble {
    position: relative;
  }
  .input-bubble::before {
    content: '';
    position: absolute;
    bottom: -2px;
    left: 10%;
    width: 4px;
    height: 4px;
    border-radius: 50%;
    background: rgba(255,255,255,0.6);
    opacity: 0;
    pointer-events: none;
    animation: none;
  }
  .input-bubble.bubble-focus::before {
    animation: bubbleRise 0.8s ease-out infinite;
  }
  @keyframes bubbleRise {
    0%   { transform: translateY(0) scale(1); opacity: 0.7; }
    100% { transform: translateY(-24px) scale(1.5); opacity: 0; }
  }
  .input-bubble.bubble-focus::after {
    content: '';
    position: absolute;
    bottom: -2px;
    left: 70%;
    width: 3px;
    height: 3px;
    border-radius: 50%;
    background: rgba(255,255,255,0.5);
    opacity: 0;
    pointer-events: none;
    animation: bubbleRise 0.6s ease-out 0.3s infinite;
  }
`;

if (typeof document !== 'undefined') {
  const styleEl = document.createElement('style');
  styleEl.textContent = BUBBLE_STYLES;
  document.head.appendChild(styleEl);
}

// -----------------------------------------------------------------------------
// 2. Main Component
// -----------------------------------------------------------------------------
function PrivacySettings({
  privacyData,            // current privacy settings: { profileVisibility, showOnlineStatus, allowActivitySharing }
  onSaveImmediate,        // function to call for immediate save (saveNow)
}) {
  // ---- Local state ----
  const [localPrivacy, setLocalPrivacy] = useState(() => ({
    profileVisibility: 'members',   // 'everyone' | 'members' | 'onlyMe'
    showOnlineStatus: true,
    allowActivitySharing: true,
    ...privacyData,
  }));

  const [focusedField, setFocusedField] = useState(null);

  // Sync when parent data changes
  useEffect(() => {
    if (privacyData) {
      setLocalPrivacy(prev => ({ ...prev, ...privacyData }));
    }
  }, [privacyData]);

  // ---- Generic save helper ----
  const saveAndNotify = useCallback((field, value) => {
    const updated = { ...localPrivacy, [field]: value };
    setLocalPrivacy(updated);
    // Immediate save for all privacy changes
    onSaveImmediate(updated, { section: 'Privacy', fieldName: field });
  }, [localPrivacy, onSaveImmediate]);

  // ---- Handlers ----
  const handleVisibilityChange = useCallback((e) => {
    const newValue = e.target.value;
    saveAndNotify('profileVisibility', newValue);
  }, [saveAndNotify]);

  const handleOnlineStatusChange = useCallback((newValue) => {
    saveAndNotify('showOnlineStatus', newValue);
  }, [saveAndNotify]);

  const handleActivitySharingChange = useCallback((newValue) => {
    saveAndNotify('allowActivitySharing', newValue);
  }, [saveAndNotify]);

  // ---- Focus/blur for bubble animation on select (optional) ----
  const handleFocus = (field) => setFocusedField(field);
  const handleBlur = () => setFocusedField(null);

  // ---- Style definitions ----
  const glassCard = {
    background: 'rgba(8, 37, 62, 0.55)',
    backdropFilter: 'blur(12px)',
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    border: '1px solid rgba(255,255,255,0.12)',
    boxShadow: '0 4px 20px rgba(0,0,0,0.3)',
  };

  const labelStyle = {
    color: '#87CEEB',
    fontSize: 13,
    fontWeight: 600,
    marginBottom: 6,
    display: 'block',
  };

  const selectContainerStyle = {
    display: 'flex',
    alignItems: 'center',
  };

  const selectStyle = {
    padding: '10px 12px',
    borderRadius: 8,
    border: '1px solid rgba(255,255,255,0.15)',
    background: 'rgba(255,255,255,0.08)',
    color: '#B0E0E6',
    fontSize: 14,
    outline: 'none',
    cursor: 'pointer',
    transition: 'border 0.2s, box-shadow 0.2s',
    boxShadow: 'none',
    minWidth: 160,
    appearance: 'none',                  // remove default OS styling
    WebkitAppearance: 'none',
    MozAppearance: 'none',
  };

  // Dynamic style for focused select
  const selectFocusStyle = {
    border: '1px solid rgba(0,180,216,0.6)',
    boxShadow: '0 0 8px rgba(0,180,216,0.4)',
  };

  // Combine static and dynamic
  const selectStyleCombined = {
    ...selectStyle,
    ...(focusedField === 'visibility' ? selectFocusStyle : {}),
  };

  // ---- Render ----
  return (
    <div style={{ maxWidth: 560, margin: '0 auto' }}>
      {/* Profile Visibility */}
      <div style={glassCard}>
        <label style={labelStyle} htmlFor="privacy-visibility">
          Profile Visibility
        </label>
        <p style={{ color: '#87CEEB', fontSize: 12, marginBottom: 8 }}>
          Control who can see your profile.
        </p>
        <div style={selectContainerStyle}>
          <div
            className={`input-bubble ${focusedField === 'visibility' ? 'bubble-focus' : ''}`}
            style={{ position: 'relative' }}
          >
            <select
              id="privacy-visibility"
              value={localPrivacy.profileVisibility}
              onChange={handleVisibilityChange}
              onFocus={() => handleFocus('visibility')}
              onBlur={handleBlur}
              style={selectStyleCombined}
              aria-label="Profile visibility"
            >
              <option value="everyone">Everyone</option>
              <option value="members">Members Only</option>
              <option value="onlyMe">Only Me</option>
            </select>
          </div>
        </div>
      </div>

      {/* Show Online Status */}
      <div style={glassCard}>
        <label style={labelStyle}>
          Show Online Status
        </label>
        <p style={{ color: '#87CEEB', fontSize: 12, marginBottom: 8 }}>
          Let others see when you are online.
        </p>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <ToggleSwitch
            checked={localPrivacy.showOnlineStatus}
            onChange={handleOnlineStatusChange}
            label=""
            size="md"
          />
          <span style={{ color: '#B0E0E6', fontSize: 14 }}>
            {localPrivacy.showOnlineStatus ? 'Visible' : 'Hidden'}
          </span>
        </div>
      </div>

      {/* Allow Activity Sharing */}
      <div style={glassCard}>
        <label style={labelStyle}>
          Allow Activity Sharing
        </label>
        <p style={{ color: '#87CEEB', fontSize: 12, marginBottom: 8 }}>
          Share your activity feed with others.
        </p>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <ToggleSwitch
            checked={localPrivacy.allowActivitySharing}
            onChange={handleActivitySharingChange}
            label=""
            size="md"
          />
          <span style={{ color: '#B0E0E6', fontSize: 14 }}>
            {localPrivacy.allowActivitySharing ? 'Enabled' : 'Disabled'}
          </span>
        </div>
      </div>
    </div>
  );
}

export default React.memo(PrivacySettings);