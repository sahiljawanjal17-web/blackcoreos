/**
 * =============================================================================
 * sections/AppearanceSettings.jsx  (v1.1.0 — Polished Underwater Appearance Panel)
 * =============================================================================
 * Lets the user customise the visual appearance of the application: theme
 * (Light, Dark, System), language, and base font size. Every change applies
 * instantly to the UI and is saved immediately via `saveNow`. The GreatSageOrb
 * announces each change. The interface follows the underwater glass‑morphism
 * style with focus‑triggered bubble animations and a custom‑styled slider.
 *
 * उपयोगकर्ता को एप्लिकेशन की दृश्य उपस्थिति अनुकूलित करने देता है: थीम
 * (लाइट, डार्क, सिस्टम), भाषा और आधार फ़ॉन्ट आकार। हर बदलाव तुरंत UI पर
 * लागू होता है और `saveNow` के माध्यम से तुरंत सेव होता है। GreatSageOrb
 * प्रत्येक बदलाव की सूचना देता है। इंटरफ़ेस पानी के नीचे ग्लास‑मॉर्फ़िज़्म
 * शैली का अनुसरण करता है जिसमें फ़ोकस‑ट्रिगर बुलबुला एनिमेशन और एक कस्टम‑
 * स्टाइल्ड स्लाइडर शामिल है।
 *
 * Key Features (मुख्य विशेषताएँ):
 *   - Theme selector: Light / Dark / System (card buttons)
 *   - Language dropdown: Hindi, English
 *   - Font size slider: Small – Medium – Large (maps to CSS variable)
 *   - Instant visual feedback (theme & font size update immediately)
 *   - All changes saved immediately (saveNow)
 *   - Underwater‑themed colours and glass‑morphism
 *   - Accessible: proper labels, keyboard support for select & slider
 *   - GreatSageOrb integration (via parent) – spoken confirmation
 *   - Bubble focus animation on the language select
 *   - Polished slider with gradient track and glowing thumb
 *
 * Usage (उपयोग):
 *   <AppearanceSettings
 *     appearanceData={userAppearance}
 *     onSaveImmediate={saveNow}
 *   />
 *
 * Author (लेखक)     : Senior Full‑Stack Developer (AI)
 * Created (निर्मित) : 2026-06-06
 * Last Updated       : 2026-06-06 (Polished, detailed comments, slider upgrade)
 * Version (संस्करण)  : 1.1.0
 * =============================================================================
 */

import React, { useState, useEffect, useCallback } from 'react';

// -----------------------------------------------------------------------------
// 1. Bubble focus animation – inject keyframes once (same as ProfileSettings)
//    बुलबुला फ़ोकस एनीमेशन – एक बार कीफ्रेम इंजेक्ट करें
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
// 2. Theme card – a clickable card that represents a theme option
//    थीम कार्ड – एक क्लिक करने योग्य कार्ड जो थीम विकल्प दर्शाता है
// -----------------------------------------------------------------------------
function ThemeCard({ theme, active, onSelect, label, icon }) {
  const isActive = active === theme;

  // Dynamic style – active cards glow with cyan, inactive are subdued
  // गतिशील शैली – सक्रिय कार्ड सायन चमक के साथ, निष्क्रिय धूमिल
  const cardStyle = {
    flex: 1,
    padding: '16px 12px',
    borderRadius: 12,
    textAlign: 'center',
    cursor: 'pointer',
    border: isActive ? '2px solid #00B4D8' : '1px solid rgba(255,255,255,0.12)',
    background: isActive ? 'rgba(0,180,216,0.15)' : 'rgba(8, 37, 62, 0.3)',
    boxShadow: isActive ? '0 0 14px rgba(0,180,216,0.4)' : 'none',
    transition: 'border 0.2s, background 0.2s, box-shadow 0.2s, transform 0.15s',
    transform: 'scale(1)',
  };

  return (
    <div
      style={cardStyle}
      onClick={() => onSelect(theme)}
      onMouseEnter={(e) => { e.currentTarget.style.transform = 'scale(1.03)'; }}
      onMouseLeave={(e) => { e.currentTarget.style.transform = 'scale(1)'; }}
      role="button"
      tabIndex={0}
      aria-pressed={isActive}
      aria-label={`${label} theme`}
      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') onSelect(theme); }}
    >
      {/* Large icon for quick visual identification / त्वरित पहचान के लिए बड़ा आइकन */}
      <div style={{ fontSize: 28, marginBottom: 8 }}>{icon}</div>
      <div style={{ color: '#B0E0E6', fontWeight: 600, fontSize: 14 }}>{label}</div>
    </div>
  );
}

// -----------------------------------------------------------------------------
// 3. Main Component
//    मुख्य कम्पोनेंट
// -----------------------------------------------------------------------------
function AppearanceSettings({
  appearanceData,        // current appearance settings: { theme, language, fontSize }
  onSaveImmediate,       // function to call for immediate save (saveNow)
}) {
  // ---- Local state with defaults (default: system theme, English, medium font) ----
  // स्थानीय स्थिति (डिफ़ॉल्ट: सिस्टम थीम, अंग्रेज़ी, मध्यम फ़ॉन्ट)
  const [localAppearance, setLocalAppearance] = useState(() => ({
    theme: 'system',      // 'light' | 'dark' | 'system'
    language: 'english',  // 'english' | 'hindi'
    fontSize: 2,          // 1 (small), 2 (medium), 3 (large) → 14px, 16px, 18px
    ...appearanceData,
  }));

  // ---- Sync with parent data (for example after a page refresh) ----
  // माता‑पिता डेटा के साथ सिंक (उदाहरण के लिए पृष्ठ रिफ्रेश के बाद)
  useEffect(() => {
    if (appearanceData) {
      setLocalAppearance(prev => ({ ...prev, ...appearanceData }));
    }
  }, [appearanceData]);

  // ---- Apply theme and font size to the document immediately ----
  // तुरंत थीम और फ़ॉन्ट आकार को दस्तावेज़ पर लागू करें
  useEffect(() => {
    const root = document.documentElement;

    // Determine effective theme: if system, use browser preference
    let effectiveTheme = localAppearance.theme;
    if (effectiveTheme === 'system') {
      effectiveTheme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    }
    root.setAttribute('data-theme', effectiveTheme);

    // Map fontSize 1-3 to pixel sizes (14, 16, 18) and set CSS variable
    const fontSizes = [14, 16, 18];
    const baseSize = fontSizes[localAppearance.fontSize - 1] || 16;
    root.style.setProperty('--font-size-base', `${baseSize}px`);
    // The rest of the app uses this variable to scale text
  }, [localAppearance.theme, localAppearance.fontSize]);

  // ---- Focus state for bubble animation on the language select ----
  // भाषा चयन पर बुलबुला एनीमेशन के लिए फ़ोकस स्थिति
  const [focusedField, setFocusedField] = useState(null);
  const handleFocus = (field) => setFocusedField(field);
  const handleBlur = () => setFocusedField(null);

  // ---- Generic save helper – updates local state and triggers immediate save ----
  // सामान्य सेव सहायक – स्थानीय स्थिति अपडेट करता है और तत्काल सेव ट्रिगर करता है
  const saveAndNotify = useCallback((field, value) => {
    const updated = { ...localAppearance, [field]: value };
    setLocalAppearance(updated);
    // The auto‑save hook will pass the change to the PersistenceEngine and
    // GreatSageOrb will announce the save automatically.
    onSaveImmediate(updated, { section: 'Appearance', fieldName: field });
  }, [localAppearance, onSaveImmediate]);

  // ---- Handlers for each control ----
  const handleThemeChange = useCallback((newTheme) => {
    saveAndNotify('theme', newTheme);
  }, [saveAndNotify]);

  const handleLanguageChange = useCallback((e) => {
    const newLang = e.target.value;
    saveAndNotify('language', newLang);
  }, [saveAndNotify]);

  const handleFontSizeChange = useCallback((e) => {
    const newSize = parseInt(e.target.value, 10); // 1,2,3
    saveAndNotify('fontSize', newSize);
  }, [saveAndNotify]);

  // ---- Theme options array ----
  const themes = [
    { key: 'light', label: 'Light', icon: '☀️' },
    { key: 'dark', label: 'Dark', icon: '🌙' },
    { key: 'system', label: 'System', icon: '💻' },
  ];

  // ---- Styles matching UnderwaterTheme ----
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
    marginBottom: 8,
    display: 'block',
  };

  // Base select style (shared)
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
    minWidth: 160,
    appearance: 'none',
    WebkitAppearance: 'none',
    MozAppearance: 'none',
  };

  // Merge with focus glow
  const selectStyleWithFocus = {
    ...selectStyle,
    ...(focusedField === 'language' ? {
      border: '1px solid rgba(0,180,216,0.6)',
      boxShadow: '0 0 8px rgba(0,180,216,0.4)',
    } : {}),
  };

  // ---- Slider ID used for custom styling ----
  const sliderId = 'font-size-slider';

  // ---- Render ----
  return (
    <div style={{ maxWidth: 560, margin: '0 auto' }}>
      {/* ================================================================= */}
      {/* Theme Selector (थीम चयनकर्ता) */}
      {/* ================================================================= */}
      <div style={glassCard}>
        <label style={labelStyle}>Theme</label>
        <div style={{ display: 'flex', gap: 8 }}>
          {themes.map(t => (
            <ThemeCard
              key={t.key}
              theme={t.key}
              active={localAppearance.theme}
              onSelect={handleThemeChange}
              label={t.label}
              icon={t.icon}
            />
          ))}
        </div>
      </div>

      {/* ================================================================= */}
      {/* Language Selector (भाषा चयनकर्ता) */}
      {/* ================================================================= */}
      <div style={glassCard}>
        <label style={labelStyle} htmlFor="language-select">Language</label>
        <div className={`input-bubble ${focusedField === 'language' ? 'bubble-focus' : ''}`}>
          <select
            id="language-select"
            value={localAppearance.language}
            onChange={handleLanguageChange}
            onFocus={() => handleFocus('language')}
            onBlur={handleBlur}
            style={selectStyleWithFocus}
            aria-label="Select language"
          >
            <option value="english">English</option>
            <option value="hindi">हिन्दी (Hindi)</option>
          </select>
        </div>
      </div>

      {/* ================================================================= */}
      {/* Font Size Slider (फ़ॉन्ट आकार स्लाइडर) */}
      {/* ================================================================= */}
      <div style={glassCard}>
        <label style={labelStyle}>Font Size</label>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <span style={{ color: '#87CEEB', fontSize: 12 }}>A</span>
          <input
            id={sliderId}
            type="range"
            min="1"
            max="3"
            step="1"
            value={localAppearance.fontSize}
            onChange={handleFontSizeChange}
            style={{
              flex: 1,
              height: 6,
              borderRadius: 3,
              background: 'transparent', // we style the track via the injected CSS
              outline: 'none',
              appearance: 'none',
              WebkitAppearance: 'none',
              cursor: 'pointer',
            }}
            aria-label="Font size slider"
          />
          <span style={{ color: '#87CEEB', fontSize: 18 }}>A</span>
        </div>
        <div style={{ color: '#87CEEB', fontSize: 11, marginTop: 8, textAlign: 'center' }}>
          {localAppearance.fontSize === 1 ? 'Small' : localAppearance.fontSize === 2 ? 'Medium' : 'Large'}
        </div>
      </div>

      {/* ================================================================= */}
      {/* Custom slider styles (pseudo‑elements cannot be styled inline)   */}
      {/* कस्टम स्लाइडर शैलियाँ (छद्म‑तत्व इनलाइन स्टाइल नहीं हो सकते)    */}
      {/* ================================================================= */}
      <style>{`
        /* Track gradient – the filled portion shows the active cyan */
        #${sliderId}::-webkit-slider-runnable-track {
          height: 6px;
          border-radius: 3px;
          background: linear-gradient(to right, #00B4D8 0%, #00B4D8 ${(localAppearance.fontSize - 1) * 50}%, rgba(255,255,255,0.15) ${(localAppearance.fontSize - 1) * 50}%);
        }
        #${sliderId}::-moz-range-track {
          height: 6px;
          border-radius: 3px;
          background: linear-gradient(to right, #00B4D8 0%, #00B4D8 ${(localAppearance.fontSize - 1) * 50}%, rgba(255,255,255,0.15) ${(localAppearance.fontSize - 1) * 50}%);
        }
        /* Thumb – a glowing bubble */
        #${sliderId}::-webkit-slider-thumb {
          -webkit-appearance: none;
          appearance: none;
          width: 18px;
          height: 18px;
          border-radius: 50%;
          background: #E0FFFF;
          box-shadow: 0 0 6px #00B4D8;
          margin-top: -6px;
          cursor: pointer;
          transition: box-shadow 0.2s;
        }
        #${sliderId}::-moz-range-thumb {
          width: 18px;
          height: 18px;
          border-radius: 50%;
          background: #E0FFFF;
          box-shadow: 0 0 6px #00B4D8;
          border: none;
          cursor: pointer;
        }
        /* Focus glow on thumb */
        #${sliderId}:focus {
          outline: none;
        }
        #${sliderId}:focus::-webkit-slider-thumb {
          box-shadow: 0 0 12px #00B4D8;
        }
        #${sliderId}:focus::-moz-range-thumb {
          box-shadow: 0 0 12px #00B4D8;
        }
      `}</style>
    </div>
  );
}

export default React.memo(AppearanceSettings);