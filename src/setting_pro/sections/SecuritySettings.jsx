/**
 * =============================================================================
 * sections/SecuritySettings.jsx  (v1.0.0 — Underwater Security Command)
 * =============================================================================
 * Manages all account‑security settings inside the Settings page. Every
 * sensitive action (password change, 2FA toggle, device revoke) is gated
 * behind a re‑authentication modal. The UI uses glass‑morphism and focus‑
 * triggered bubble animations, fully integrated with the UnderwaterTheme,
 * GreatSageOrb, and the auto‑save system.
 *
 * सेटिंग पेज के अंदर सभी खाता‑सुरक्षा सेटिंग्स का प्रबंधन करता है। हर
 * संवेदनशील क्रिया (पासवर्ड बदलना, 2FA टॉगल, डिवाइस रिवोक) पुनः‑प्रमाणीकरण
 * मोडल के पीछे सुरक्षित है। UI ग्लास‑मॉर्फ़िज़्म और फ़ोकस‑ट्रिगर बुलबुला
 * एनिमेशन का उपयोग करता है, पूरी तरह से UnderwaterTheme, GreatSageOrb और
 * ऑटो‑सेव सिस्टम के साथ एकीकृत।
 *
 * Features (विशेषताएँ):
 *   - Security Score ring with threat level badge.
 *   - Password change flow (ReAuth → StrengthBar → immediate save).
 *   - Two‑Factor Authentication toggle (ReAuth when enabling).
 *   - Trusted Devices list with revoke (ReAuth per device).
 *   - Login Activity table with suspicious activity warning banner.
 *   - All inputs auto‑save (debounced text, immediate toggle/revoke).
 *   - GreatSageOrb speaks each successful save.
 *
 * Usage (उपयोग):
 *   <SecuritySettings
 *     securityData={userSecurity}
 *     onSaveDebounced={triggerSave}
 *     onSaveImmediate={saveNow}
 *     onReAuthRequest={openReAuth}
 *   />
 *
 * Author (लेखक)     : Senior Full‑Stack Developer (AI)
 * Created (निर्मित) : 2026-06-05
 * Version (संस्करण)  : 1.0.0
 * =============================================================================
 */

import React, { useState, useEffect, useCallback, useRef } from 'react';
import ProgressRing from '../shared/ProgressRing';
import ToggleSwitch from '../shared/ToggleSwitch';
import StrengthBar from '../shared/StrengthBar';
import {
  checkPasswordStrength,
  getPasswordStrengthLabel,
  analyze2FA,
  analyzeDeviceTrust,
  detectThreatsFromActivities,
} from '../../engines/accountsSecurityEngine';

// -----------------------------------------------------------------------------
// 1. Bubble focus animation (same as in ProfileSettings)
// -----------------------------------------------------------------------------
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
function SecuritySettings({
  securityData,          // current security data (password, devices, twoFAEnabled, backupCodes, recentActivities, ...)
  onSaveDebounced,       // function for debounced save (triggerSave)
  onSaveImmediate,       // function for immediate save (saveNow)
  onReAuthRequest,       // function to open ReAuthModal(callback) – parent provides
}) {
  // ---- Local state ----
  const [localSecurity, setLocalSecurity] = useState(() => ({ ...securityData }));
  const [errors, setErrors] = useState({});
  const [focusedField, setFocusedField] = useState(null);

  // Password change flow
  const [passwordState, setPasswordState] = useState('idle'); // 'idle' | 'input' | 'success'
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordError, setPasswordError] = useState('');

  // Derived data via engine helpers (reactive to localSecurity)
  const passwordStrength = checkPasswordStrength(newPassword || '');
  const strengthLabel = getPasswordStrengthLabel(passwordStrength);

  // Sync local state when parent data changes
  useEffect(() => {
    if (securityData) {
      setLocalSecurity({ ...securityData });
    }
  }, [securityData]);

  // ---- Handlers ----

  // Save helper (generic)
  const save = useCallback((updatedFields, fieldName, immediate = false) => {
    const updated = { ...localSecurity, ...updatedFields };
    setLocalSecurity(updated);
    if (immediate) {
      onSaveImmediate(updated, { section: 'Security', fieldName });
    } else {
      onSaveDebounced(updated, { section: 'Security', fieldName });
    }
  }, [localSecurity, onSaveDebounced, onSaveImmediate]);

  // Password change flow
  const handleChangePasswordClick = useCallback(() => {
    if (onReAuthRequest) {
      onReAuthRequest(() => {
        // After successful re‑auth, show new password form
        setPasswordState('input');
        setNewPassword('');
        setConfirmPassword('');
        setPasswordError('');
      });
    }
  }, [onReAuthRequest]);

  const handlePasswordSubmit = useCallback(() => {
    if (!newPassword || newPassword !== confirmPassword) {
      setPasswordError('पासवर्ड मेल नहीं खाते। / Passwords do not match.');
      return;
    }
    if (passwordStrength < 40) {
      setPasswordError('पासवर्ड बहुत कमजोर है। कृपया मजबूत पासवर्ड चुनें। / Password is too weak.');
      return;
    }
    // Save password immediately (sensitive)
    save({ password: newPassword }, 'Password', true);
    setPasswordState('success');
    setPasswordError('');
    // Reset after a moment
    setTimeout(() => setPasswordState('idle'), 2000);
  }, [newPassword, confirmPassword, passwordStrength, save]);

  // 2FA toggle
  const handle2FAToggle = useCallback((newValue) => {
    if (newValue) {
      // Enabling 2FA → requires re‑auth
      if (onReAuthRequest) {
        onReAuthRequest(() => {
          save({ twoFAEnabled: true }, '2FA', true);
        });
      }
    } else {
      // Disabling 2FA → still require re‑auth (sensitive)
      if (onReAuthRequest) {
        onReAuthRequest(() => {
          save({ twoFAEnabled: false, backupCodes: [] }, '2FA', true);
        });
      }
    }
  }, [onReAuthRequest, save]);

  // Regenerate backup codes
  const handleRegenerateCodes = useCallback(() => {
    const codes = Array.from({ length: 6 }, () =>
      Math.random().toString(36).substring(2, 8).toUpperCase()
    );
    save({ backupCodes: codes }, 'Backup Codes', true);
  }, [save]);

  // Device revoke
  const handleRevokeDevice = useCallback((deviceId) => {
    if (onReAuthRequest) {
      onReAuthRequest(() => {
        const updatedDevices = (localSecurity.devices || []).filter(d => d.id !== deviceId);
        save({ devices: updatedDevices }, 'Device', true);
      });
    }
  }, [localSecurity.devices, onReAuthRequest, save]);

  // ---- Focus/blur for bubble animation ----
  const handleFocus = (field) => setFocusedField(field);
  const handleBlur = () => setFocusedField(null);

  // ---- Computed values from engine ----
  const deviceTrust = analyzeDeviceTrust(localSecurity.devices || []);
  const twoFA = analyze2FA(localSecurity.twoFAEnabled, localSecurity.backupCodes);
  const threats = detectThreatsFromActivities(localSecurity.recentActivities || []);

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
    marginBottom: 4,
    display: 'block',
  };

  const inputStyle = (fieldName) => ({
    width: '100%',
    padding: '10px 12px',
    borderRadius: 8,
    border: errors[fieldName]
      ? '1px solid #EF4444'
      : '1px solid rgba(255,255,255,0.15)',
    background: 'rgba(255,255,255,0.08)',
    color: '#B0E0E6',
    fontSize: 14,
    outline: 'none',
    transition: 'border 0.2s, box-shadow 0.2s',
    boxShadow: focusedField === fieldName
      ? '0 0 8px rgba(0,180,216,0.4)'
      : 'none',
  });

  // ---- Render ----
  return (
    <div style={{ maxWidth: 640, margin: '0 auto' }}>
      {/* Security Score & Threat Level */}
      <div style={{ ...glassCard, display: 'flex', alignItems: 'center', gap: 24 }}>
        <ProgressRing
          value={localSecurity.securityScore ?? 0}
          label="Security Score"
          size={80}
          strokeWidth={6}
        />
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
            <span
              style={{
                width: 12,
                height: 12,
                borderRadius: '50%',
                backgroundColor:
                  localSecurity.threatLevel === 'danger' ? '#EF4444' :
                  localSecurity.threatLevel === 'warning' ? '#F59E0B' : '#10B981',
                boxShadow: `0 0 8px ${
                  localSecurity.threatLevel === 'danger' ? '#EF4444' :
                  localSecurity.threatLevel === 'warning' ? '#F59E0B' : '#10B981'
                }`,
              }}
            />
            <span style={{ color: '#E0FFFF', fontWeight: 600, fontSize: 16 }}>
              {localSecurity.threatLevel === 'danger' ? 'Danger' :
               localSecurity.threatLevel === 'warning' ? 'Warning' : 'Safe'}
            </span>
          </div>
          <p style={{ color: '#87CEEB', fontSize: 13, margin: 0 }}>
            Your current security standing.
          </p>
        </div>
      </div>

      {/* Change Password */}
      <div style={glassCard}>
        <label style={labelStyle}>Password</label>
        {passwordState === 'idle' && (
          <button
            onClick={handleChangePasswordClick}
            style={{
              background: 'rgba(0,180,216,0.25)',
              border: 'none',
              borderRadius: 8,
              padding: '8px 16px',
              color: '#E0FFFF',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            Change Password
          </button>
        )}
        {passwordState === 'input' && (
          <div>
            <div className={`input-bubble ${focusedField === 'newPassword' ? 'bubble-focus' : ''}`}>
              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                onFocus={() => handleFocus('newPassword')}
                onBlur={handleBlur}
                placeholder="New password"
                style={inputStyle('newPassword')}
                aria-label="New password"
              />
            </div>
            <div style={{ marginTop: 8 }}>
              <StrengthBar score={passwordStrength} size="sm" />
            </div>
            <div className={`input-bubble ${focusedField === 'confirmPassword' ? 'bubble-focus' : ''}`} style={{ marginTop: 8 }}>
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                onFocus={() => handleFocus('confirmPassword')}
                onBlur={handleBlur}
                placeholder="Confirm new password"
                style={inputStyle('confirmPassword')}
                aria-label="Confirm new password"
              />
            </div>
            {passwordError && <div style={{ color: '#EF4444', fontSize: 12, marginTop: 4 }}>{passwordError}</div>}
            <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
              <button
                onClick={handlePasswordSubmit}
                style={{
                  background: 'rgba(0,180,216,0.25)',
                  border: 'none',
                  borderRadius: 8,
                  padding: '8px 16px',
                  color: '#E0FFFF',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                Save Password
              </button>
              <button
                onClick={() => setPasswordState('idle')}
                style={{
                  background: 'transparent',
                  border: '1px solid rgba(255,255,255,0.2)',
                  borderRadius: 8,
                  padding: '8px 16px',
                  color: '#87CEEB',
                  cursor: 'pointer',
                }}
              >
                Cancel
              </button>
            </div>
          </div>
        )}
        {passwordState === 'success' && (
          <div style={{ color: '#10B981', fontSize: 14, marginTop: 8 }}>
            Password updated successfully ✓
          </div>
        )}
      </div>

      {/* Two‑Factor Authentication */}
      <div style={glassCard}>
        <label style={labelStyle}>Two‑Factor Authentication (2FA)</label>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <ToggleSwitch
            checked={localSecurity.twoFAEnabled || false}
            onChange={handle2FAToggle}
            disabled={false}
          />
          <span style={{ color: '#B0E0E6', fontSize: 14 }}>
            {localSecurity.twoFAEnabled ? 'Enabled' : 'Disabled'}
          </span>
        </div>
        {localSecurity.twoFAEnabled && (
          <div style={{ marginTop: 12 }}>
            <p style={{ color: '#87CEEB', fontSize: 13, marginBottom: 8 }}>
              Backup Codes (save these securely):
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {(localSecurity.backupCodes || []).map((code, idx) => (
                <code
                  key={idx}
                  style={{
                    background: 'rgba(255,255,255,0.1)',
                    padding: '4px 8px',
                    borderRadius: 4,
                    fontFamily: 'monospace',
                    fontSize: 13,
                    color: '#E0FFFF',
                  }}
                >
                  {code}
                </code>
              ))}
            </div>
            <button
              onClick={handleRegenerateCodes}
              style={{
                marginTop: 8,
                background: 'transparent',
                border: '1px solid rgba(255,255,255,0.2)',
                borderRadius: 6,
                padding: '4px 12px',
                color: '#87CEEB',
                cursor: 'pointer',
                fontSize: 13,
              }}
            >
              Regenerate Codes
            </button>
            {/* Optional QR placeholder */}
            <div style={{ marginTop: 12, color: '#87CEEB', fontSize: 12, fontStyle: 'italic' }}>
              (QR code for authenticator app can be displayed here)
            </div>
          </div>
        )}
      </div>

      {/* Trusted Devices */}
      <div style={glassCard}>
        <label style={labelStyle}>Trusted Devices</label>
        {(!localSecurity.devices || localSecurity.devices.length === 0) ? (
          <p style={{ color: '#87CEEB', fontSize: 13 }}>No devices registered.</p>
        ) : (
          <div>
            {localSecurity.devices.map((device, index) => (
              <div
                key={device.id || index}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '8px 0',
                  borderBottom: '1px solid rgba(255,255,255,0.08)',
                  transition: 'opacity 0.3s',
                }}
              >
                <div>
                  <div style={{ color: '#B0E0E6', fontSize: 14 }}>{device.name || device.id}</div>
                  {device.lastActive && (
                    <div style={{ color: '#87CEEB', fontSize: 12 }}>
                      Last active: {new Date(device.lastActive).toLocaleString()}
                    </div>
                  )}
                </div>
                <button
                  onClick={() => handleRevokeDevice(device.id)}
                  style={{
                    background: 'transparent',
                    border: '1px solid rgba(255,255,255,0.2)',
                    borderRadius: 6,
                    padding: '4px 12px',
                    color: '#EF4444',
                    cursor: 'pointer',
                    fontSize: 13,
                  }}
                  aria-label={`Revoke device ${device.name || device.id}`}
                >
                  Revoke
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Login Activity */}
      <div style={glassCard}>
        <label style={labelStyle}>Login Activity</label>
        {threats.hasFailedLogins || threats.hasUnknownDeviceLogin ? (
          <div
            style={{
              background: 'rgba(239,68,68,0.15)',
              border: '1px solid #EF4444',
              borderRadius: 8,
              padding: '8px 12px',
              marginBottom: 12,
              color: '#EF4444',
              fontSize: 13,
              animation: 'threatPulse 2s ease-in-out infinite',
            }}
          >
            ⚠️ Unusual activity detected — review recent logins below.
          </div>
        ) : null}
        {(!localSecurity.recentActivities || localSecurity.recentActivities.length === 0) ? (
          <p style={{ color: '#87CEEB', fontSize: 13 }}>No recent activity.</p>
        ) : (
          <div>
            {localSecurity.recentActivities.map((activity, idx) => (
              <div
                key={idx}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '6px 0',
                  borderBottom: '1px solid rgba(255,255,255,0.06)',
                }}
              >
                <div>
                  <span style={{ color: '#B0E0E6', fontSize: 13 }}>
                    {activity.type === 'login' ? 'Login' : activity.type}
                    {' '}
                    {activity.success ? '✅' : '❌'}
                  </span>
                  <span style={{ color: '#87CEEB', fontSize: 12, marginLeft: 8 }}>
                    {activity.deviceName || activity.deviceId || 'Unknown device'}
                  </span>
                </div>
                <span style={{ color: '#87CEEB', fontSize: 12 }}>
                  {activity.timestamp ? new Date(activity.timestamp).toLocaleString() : ''}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Inline keyframe for threat pulse */}
      <style>{`
        @keyframes threatPulse {
          0%, 100% { opacity: 1; }
          50%      { opacity: 0.7; }
        }
      `}</style>
    </div>
  );
}

export default React.memo(SecuritySettings);