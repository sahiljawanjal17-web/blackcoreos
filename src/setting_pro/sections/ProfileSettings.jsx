/**
 * =============================================================================
 * sections/ProfileSettings.jsx  (v1.0.0 — Underwater Profile Editor)
 * =============================================================================
 * Allows the user to edit their profile fields (photo, name, username, email,
 * bio, tags) inside the underwater‑themed Settings page. All changes are
 * automatically saved via debounce (text inputs) or immediately (tags, photo).
 * Email change requires re‑authentication and OTP verification. The UI uses
 * glass‑morphism with bubble animations on focus and integrates with the
 * GreatSageOrb for spoken feedback.
 *
 * उपयोगकर्ता को पानी के नीचे की थीम वाले सेटिंग पेज के अंदर अपनी प्रोफ़ाइल
 * फ़ील्ड (फ़ोटो, नाम, यूज़रनेम, ईमेल, बायो, टैग) संपादित करने देता है।
 * सभी बदलाव डिबाउंस (टेक्स्ट इनपुट) या तुरंत (टैग, फ़ोटो) के ज़रिए अपने
 * आप सेव होते हैं। ईमेल बदलने के लिए पुनः‑प्रमाणीकरण और OTP सत्यापन
 * आवश्यक है। UI ग्लास‑मॉर्फ़िज़्म और फ़ोकस पर बुलबुले एनीमेशन के साथ
 * GreatSageOrb से बोले जाने वाले फ़ीडबैक के साथ एकीकृत है。
 *
 * Key Features (मुख्य विशेषताएँ):
 *   - All fields auto‑save: name, username, bio, tags → debounce; photo → immediate.
 *   - Email change with re‑authentication flow (ReAuthModal) and OTP simulation.
 *   - Underwater glass design with focus‑triggered bubble animations.
 *   - Integration with AccountsIdentityCoreBridge for validation & patching.
 *   - Accessible: labels, keyboard navigation, error messages.
 *   - Fully commented with bilingual explanations.
 *
 * Usage (उपयोग):
 *   <ProfileSettings
 *     profileData={userProfile}
 *     onSaveDebounced={triggerSave}      // from useAutoSave
 *     onSaveImmediate={saveNow}          // from useAutoSave
 *     onEmailChangeRequest={openReAuth}  // opens parent ReAuthModal
 *   />
 *
 * Author (लेखक)     : Senior Full‑Stack Developer (AI)
 * Created (निर्मित) : 2026-06-05
 * Version (संस्करण)  : 1.0.0
 * =============================================================================
 */

import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  validateName,
  validateUsername,
  validateEmail,
  validateBio,
  validateTags,
  validateScoreField,
  normalizeIdentity,
  buildPatch,
} from '../../engines/accounts_identity_corebridge';

// -----------------------------------------------------------------------------
// 1. Constants (स्थिरांक)
// -----------------------------------------------------------------------------
const MAX_BIO_LENGTH = 300;
const MAX_TAGS = 10;
const DEBOUNCE_MS = 600; // slightly longer than the hook's default, but fine

// -----------------------------------------------------------------------------
// 2. Bubble focus animation – injected CSS (बुलबुला फ़ोकस एनीमेशन)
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
// 3. Helper: OTP simulation (वास्तविक API कॉल का स्थान लेगा)
// -----------------------------------------------------------------------------
async function sendOtpToEmail(email) {
  console.log(`[OTP] Sending OTP to ${email}...`);
  await new Promise(resolve => setTimeout(resolve, 1200));
  return 'otp-token-12345';
}

async function verifyOtp(email, otp, token) {
  console.log(`[OTP] Verifying OTP ${otp} for ${email}`);
  await new Promise(resolve => setTimeout(resolve, 800));
  return true;
}

// -----------------------------------------------------------------------------
// 4. Main Component (मुख्य कम्पोनेंट)
// -----------------------------------------------------------------------------
function ProfileSettings({
  profileData,
  onSaveDebounced,
  onSaveImmediate,
  onEmailChangeRequest,
}) {
  const [localProfile, setLocalProfile] = useState(() => normalizeIdentity(profileData || {}));
  const [errors, setErrors] = useState({});

  const [emailChangeState, setEmailChangeState] = useState('idle');
  const [newEmail, setNewEmail] = useState('');
  const [otpValue, setOtpValue] = useState('');
  const [otpToken, setOtpToken] = useState('');
  const [emailError, setEmailError] = useState('');

  const [tagInput, setTagInput] = useState('');
  const [focusedField, setFocusedField] = useState(null);

  useEffect(() => {
    if (profileData) {
      setLocalProfile(normalizeIdentity(profileData));
    }
  }, [profileData]);

  const saveTimerRef = useRef(null);
  const scheduleSave = useCallback((updatedProfile) => {
    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    saveTimerRef.current = setTimeout(() => {
      onSaveDebounced(updatedProfile, { section: 'Profile', fieldName: 'multiple' });
    }, DEBOUNCE_MS);
  }, [onSaveDebounced]);

  useEffect(() => {
    return () => {
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    };
  }, []);

  const handleFieldChange = useCallback((field, value) => {
    setLocalProfile(prev => {
      const updated = { ...prev, [field]: value };
      let error = null;
      switch (field) {
        case 'name': error = validateName(value); break;
        case 'username': error = validateUsername(value); break;
        case 'bio': error = validateBio(value); break;
        default: break;
      }
      setErrors(prevErrs => ({ ...prevErrs, [field]: error }));
      const normalized = normalizeIdentity(updated);
      scheduleSave(normalized);
      return updated;
    });
  }, [scheduleSave]);

  const handleChangeEmailClick = useCallback(() => {
    if (onEmailChangeRequest) {
      onEmailChangeRequest(() => {
        setEmailChangeState('input');
        setNewEmail('');
        setOtpValue('');
        setOtpToken('');
        setEmailError('');
      });
    }
  }, [onEmailChangeRequest]);

  const handleNewEmailSubmit = useCallback(async () => {
    const err = validateEmail(newEmail);
    if (err) {
      setEmailError(err);
      return;
    }
    setEmailError('');
    setEmailChangeState('verifying');
    try {
      const token = await sendOtpToEmail(newEmail);
      setOtpToken(token);
    } catch (e) {
      setEmailError('OTP भेजने में विफल। पुनः प्रयास करें। / Failed to send OTP. Please try again.');
      setEmailChangeState('input');
    }
  }, [newEmail]);

  const handleOtpVerify = useCallback(async () => {
    if (!otpValue || !otpToken) return;
    try {
      const success = await verifyOtp(newEmail, otpValue, otpToken);
      if (success) {
        const updated = { ...localProfile, email: newEmail.toLowerCase().trim() };
        setLocalProfile(updated);
        onSaveImmediate(updated, { section: 'Profile', fieldName: 'Email' });
        setEmailChangeState('done');
        setTimeout(() => setEmailChangeState('idle'), 2000);
      } else {
        setEmailError('OTP गलत है। / Incorrect OTP.');
      }
    } catch (e) {
      setEmailError('सत्यापन विफल। / Verification failed.');
    }
  }, [otpValue, otpToken, newEmail, localProfile, onSaveImmediate]);

  const addTag = useCallback(() => {
    const tag = tagInput.trim().toLowerCase();
    if (!tag) return;
    if (localProfile.tags && localProfile.tags.length >= MAX_TAGS) {
      setErrors(prev => ({ ...prev, tags: `अधिकतम ${MAX_TAGS} टैग की अनुमति है।` }));
      return;
    }
    if (localProfile.tags && localProfile.tags.includes(tag)) {
      setErrors(prev => ({ ...prev, tags: 'यह टैग पहले से मौजूद है।' }));
      return;
    }
    const updatedTags = [...(localProfile.tags || []), tag];
    const updated = { ...localProfile, tags: updatedTags };
    const tagsError = validateTags(updatedTags);
    setErrors(prev => ({ ...prev, tags: tagsError }));
    if (!tagsError) {
      setLocalProfile(updated);
      onSaveImmediate(updated, { section: 'Profile', fieldName: 'Tags' });
      setTagInput('');
    }
  }, [tagInput, localProfile, onSaveImmediate]);

  const removeTag = useCallback((tagToRemove) => {
    const updatedTags = (localProfile.tags || []).filter(t => t !== tagToRemove);
    const updated = { ...localProfile, tags: updatedTags };
    setLocalProfile(updated);
    onSaveImmediate(updated, { section: 'Profile', fieldName: 'Tags' });
  }, [localProfile, onSaveImmediate]);

  const handlePhotoChange = useCallback((e) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (ev) => {
        const updated = { ...localProfile, photoURL: ev.target.result };
        setLocalProfile(updated);
        onSaveImmediate(updated, { section: 'Profile', fieldName: 'Photo' });
      };
      reader.readAsDataURL(file);
    }
  }, [localProfile, onSaveImmediate]);

  const handleFocus = (field) => setFocusedField(field);
  const handleBlur = () => setFocusedField(null);

  const glassCard = {
    background: 'rgba(8, 37, 62, 0.55)',
    backdropFilter: 'blur(12px)',
    borderRadius: 16,
    padding: 24,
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

  return (
    <div style={{ maxWidth: 560, margin: '0 auto' }}>
      {/* Profile Photo */}
      <div style={{ ...glassCard, textAlign: 'center' }}>
        <label htmlFor="photo-upload" style={{ cursor: 'pointer', display: 'inline-block' }}>
          <div style={{
            width: 80,
            height: 80,
            borderRadius: '50%',
            background: localProfile.photoURL
              ? `url(${localProfile.photoURL}) center/cover`
              : 'rgba(255,255,255,0.1)',
            border: '2px dashed rgba(255,255,255,0.3)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#B0E0E6',
            fontSize: 24,
            margin: '0 auto 8px',
            position: 'relative',
            overflow: 'hidden',
          }}>
            {!localProfile.photoURL && '📷'}
          </div>
          <span style={{ color: '#87CEEB', fontSize: 13 }}>Change Photo</span>
        </label>
        <input
          id="photo-upload"
          type="file"
          accept="image/*"
          onChange={handlePhotoChange}
          style={{ display: 'none' }}
        />
      </div>

      {/* Name */}
      <div style={glassCard}>
        <label style={labelStyle}>Name</label>
        <div className={`input-bubble ${focusedField === 'name' ? 'bubble-focus' : ''}`}>
          <input
            type="text"
            value={localProfile.name || ''}
            onChange={(e) => handleFieldChange('name', e.target.value)}
            onFocus={() => handleFocus('name')}
            onBlur={handleBlur}
            style={inputStyle('name')}
            placeholder="Your full name"
            aria-label="Full name"
          />
        </div>
        {errors.name && <div style={{ color: '#EF4444', fontSize: 12, marginTop: 4 }}>{errors.name}</div>}
      </div>

      {/* Username */}
      <div style={glassCard}>
        <label style={labelStyle}>Username</label>
        <div className={`input-bubble ${focusedField === 'username' ? 'bubble-focus' : ''}`}>
          <input
            type="text"
            value={localProfile.username || ''}
            onChange={(e) => handleFieldChange('username', e.target.value)}
            onFocus={() => handleFocus('username')}
            onBlur={handleBlur}
            style={inputStyle('username')}
            placeholder="@username"
            aria-label="Username"
          />
        </div>
        {errors.username && <div style={{ color: '#EF4444', fontSize: 12, marginTop: 4 }}>{errors.username}</div>}
        <div style={{ color: '#87CEEB', fontSize: 11, marginTop: 4 }}>Must start with @, at least 3 characters after @.</div>
      </div>

      {/* Email */}
      <div style={glassCard}>
        <label style={labelStyle}>Email</label>
        {emailChangeState === 'idle' && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <span style={{ color: '#B0E0E6', fontSize: 14 }}>{localProfile.email}</span>
            <button
              onClick={handleChangeEmailClick}
              style={{
                background: 'transparent',
                border: '1px solid rgba(255,255,255,0.2)',
                borderRadius: 6,
                padding: '4px 12px',
                color: '#87CEEB',
                cursor: 'pointer',
                fontSize: 13,
              }}
            >
              Change
            </button>
          </div>
        )}
        {emailChangeState === 'input' && (
          <div>
            <div className={`input-bubble ${focusedField === 'newEmail' ? 'bubble-focus' : ''}`}>
              <input
                type="email"
                value={newEmail}
                onChange={(e) => setNewEmail(e.target.value)}
                onFocus={() => handleFocus('newEmail')}
                onBlur={handleBlur}
                placeholder="Enter new email"
                style={inputStyle('newEmail')}
                aria-label="New email"
              />
            </div>
            <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
              <button
                onClick={handleNewEmailSubmit}
                style={{
                  background: 'rgba(0,180,216,0.25)',
                  border: 'none',
                  borderRadius: 6,
                  padding: '6px 16px',
                  color: '#E0FFFF',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                Send OTP
              </button>
              <button
                onClick={() => setEmailChangeState('idle')}
                style={{
                  background: 'transparent',
                  border: '1px solid rgba(255,255,255,0.2)',
                  borderRadius: 6,
                  padding: '6px 16px',
                  color: '#87CEEB',
                  cursor: 'pointer',
                }}
              >
                Cancel
              </button>
            </div>
            {emailError && <div style={{ color: '#EF4444', fontSize: 12, marginTop: 4 }}>{emailError}</div>}
          </div>
        )}
        {emailChangeState === 'verifying' && (
          <div>
            <p style={{ color: '#87CEEB', fontSize: 13 }}>OTP sent to {newEmail}. Enter the code below.</p>
            <div className={`input-bubble ${focusedField === 'otp' ? 'bubble-focus' : ''}`}>
              <input
                type="text"
                value={otpValue}
                onChange={(e) => setOtpValue(e.target.value)}
                onFocus={() => handleFocus('otp')}
                onBlur={handleBlur}
                placeholder="Enter OTP"
                style={inputStyle('otp')}
                maxLength={6}
                aria-label="OTP code"
              />
            </div>
            <button
              onClick={handleOtpVerify}
              style={{
                marginTop: 8,
                background: 'rgba(0,180,216,0.25)',
                border: 'none',
                borderRadius: 6,
                padding: '6px 16px',
                color: '#E0FFFF',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              Verify OTP
            </button>
            {emailError && <div style={{ color: '#EF4444', fontSize: 12, marginTop: 4 }}>{emailError}</div>}
          </div>
        )}
        {emailChangeState === 'done' && (
          <div style={{ color: '#10B981', fontSize: 14 }}>Email updated successfully ✓</div>
        )}
      </div>

      {/* Bio */}
      <div style={glassCard}>
        <label style={labelStyle}>Bio</label>
        <div className={`input-bubble ${focusedField === 'bio' ? 'bubble-focus' : ''}`}>
          <textarea
            value={localProfile.bio || ''}
            onChange={(e) => handleFieldChange('bio', e.target.value)}
            onFocus={() => handleFocus('bio')}
            onBlur={handleBlur}
            style={{ ...inputStyle('bio'), minHeight: 80, resize: 'vertical' }}
            maxLength={MAX_BIO_LENGTH}
            placeholder="Tell us about yourself..."
            aria-label="Biography"
          />
        </div>
        <div style={{ color: '#87CEEB', fontSize: 11, textAlign: 'right' }}>
          {(localProfile.bio || '').length}/{MAX_BIO_LENGTH}
        </div>
        {errors.bio && <div style={{ color: '#EF4444', fontSize: 12 }}>{errors.bio}</div>}
      </div>

      {/* Tags */}
      <div style={glassCard}>
        <label style={labelStyle}>Tags</label>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 8 }}>
          {(localProfile.tags || []).map(tag => (
            <span
              key={tag}
              style={{
                background: 'rgba(0,180,216,0.2)',
                borderRadius: 20,
                padding: '4px 10px',
                fontSize: 13,
                color: '#E0FFFF',
                display: 'inline-flex',
                alignItems: 'center',
                gap: 4,
                border: '1px solid rgba(0,180,216,0.4)',
              }}
            >
              {tag}
              <button
                onClick={() => removeTag(tag)}
                style={{
                  background: 'transparent',
                  border: 'none',
                  color: '#87CEEB',
                  cursor: 'pointer',
                  fontSize: 14,
                  padding: 0,
                  lineHeight: 1,
                }}
                aria-label={`Remove tag ${tag}`}
              >
                ×
              </button>
            </span>
          ))}
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <div className={`input-bubble ${focusedField === 'tags' ? 'bubble-focus' : ''}`} style={{ flex: 1 }}>
            <input
              type="text"
              value={tagInput}
              onChange={(e) => setTagInput(e.target.value)}
              onFocus={() => handleFocus('tags')}
              onBlur={handleBlur}
              onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addTag(); } }}
              placeholder="Add a tag and press Enter"
              style={inputStyle('tags')}
              maxLength={30}
              aria-label="Add tag"
            />
          </div>
          <button
            onClick={addTag}
            style={{
              background: 'rgba(0,180,216,0.25)',
              border: 'none',
              borderRadius: 8,
              padding: '8px 16px',
              color: '#E0FFFF',
              fontWeight: 600,
              cursor: 'pointer',
              whiteSpace: 'nowrap',
            }}
          >
            Add
          </button>
        </div>
        {errors.tags && <div style={{ color: '#EF4444', fontSize: 12, marginTop: 4 }}>{errors.tags}</div>}
        <div style={{ color: '#87CEEB', fontSize: 11, marginTop: 4 }}>Max {MAX_TAGS} tags.</div>
      </div>
    </div>
  );
}

export default React.memo(ProfileSettings);