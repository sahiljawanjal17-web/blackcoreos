/**
 * =============================================================================
 * SettingsTopBar.jsx  (v1.1.0 — Polished Underwater Status Bar)
 * =============================================================================
 * A fixed top bar for the Settings page that displays two animated progress
 * rings (Profile Completeness & Security Score) and a mobile hamburger menu
 * button. Styled to float inside the UnderwaterTheme with glass‑morphism,
 * soft pulsing animations, and a subtle slide‑down entry.
 *
 * सेटिंग पेज के लिए एक स्थिर शीर्ष पट्टी जो दो एनिमेटेड प्रोग्रेस रिंग
 * (प्रोफ़ाइल पूर्णता और सुरक्षा स्कोर) और एक मोबाइल हैमबर्गर मेनू बटन
 * दिखाती है। UnderwaterTheme के अंदर तैरने के लिए ग्लास‑मॉर्फ़िज़्म,
 * हल्की धड़कन एनिमेशन और एक सहज स्लाइड‑डाउन प्रवेश के साथ स्टाइल किया गया है।
 *
 * Features (विशेषताएँ):
 *   - Profile Completeness Ring (0‑100%) with dynamic colour.
 *   - Security Score Ring (0‑100%) with threat level label.
 *   - Mobile hamburger button that animates between ≡ and ✕.
 *   - Saving pulse animation on the profile ring when auto‑save is active.
 *   - Fully accessible: proper ARIA labels, keyboard support for hamburger.
 *   - Glass‑morphism background matching the underwater palette.
 *   - Cleanup of injected keyframes on unmount to avoid memory leaks.
 *
 * Usage (उपयोग):
 *   <SettingsTopBar
 *     profileCompleteness={profileCompleteness}
 *     securityScore={securityScore}
 *     threatLevel={threatLevel}
 *     isSaving={isSaving}
 *     onMenuToggle={handleMenuToggle}
 *     isMobileMenuOpen={mobileMenuOpen}
 *     isMobile={isMobile}
 *   />
 *
 * Author (लेखक)     : Senior Full‑Stack Developer (AI)
 * Created (निर्मित) : 2026-06-04
 * Last Updated       : 2026-06-04 (Polished, optimised style injection)
 * Version (संस्करण)  : 1.1.0
 * =============================================================================
 */

import React, { useEffect, useState, useRef } from "react";
import ProgressRing from "./shared/ProgressRing";  // ✅ सही पथ // adjust path if needed

// -----------------------------------------------------------------------------
// 1. Hamburger Icon Component (हैमबर्गर आइकन कम्पोनेंट)
// -----------------------------------------------------------------------------
/**
 * Renders a three‑line hamburger icon that smoothly morphs into an X
 * when `open` is true. The lines are simple <span> elements with
 * CSS transitions on transform and opacity.
 * तीन‑लाइन वाला हैमबर्गर आइकन जो `open` के true होने पर आसानी से X में
 * बदल जाता है। लाइनें साधारण <span> एलीमेंट हैं जिनमें transform और opacity
 * पर CSS ट्रांज़िशन लगे हैं।
 */
function HamburgerIcon({ open }) {
  // Common style for each line
  const lineBase = {
    display: 'block',
    width: 20,
    height: 2,
    borderRadius: 1,
    backgroundColor: '#B0E0E6', // powder blue – matches underwater theme
    transition: 'transform 0.25s cubic-bezier(0.34, 1.56, 0.64, 1), opacity 0.2s ease',
    transformOrigin: 'center',
  };

  // Top line – rotates 45° and moves down
  const topStyle = {
    ...lineBase,
    transform: open ? 'rotate(45deg) translateY(6px)' : 'none',
  };
  // Middle line – fades out
  const midStyle = {
    ...lineBase,
    opacity: open ? 0 : 1,
    transform: open ? 'scaleX(0)' : 'none',
  };
  // Bottom line – rotates -45° and moves up
  const bottomStyle = {
    ...lineBase,
    transform: open ? 'rotate(-45deg) translateY(-6px)' : 'none',
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 4, cursor: 'pointer' }}>
      <span style={topStyle} />
      <span style={midStyle} />
      <span style={bottomStyle} />
    </div>
  );
}

// -----------------------------------------------------------------------------
// 2. Main Component (मुख्य कम्पोनेंट)
// -----------------------------------------------------------------------------
function SettingsTopBar({
  profileCompleteness = 0,
  securityScore = 0,
  threatLevel = 'safe',
  isSaving = false,
  onMenuToggle,
  isMobileMenuOpen = false,
  isMobile = false,
}) {
  // ---- Mount animation state ----
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    // Trigger after a tiny delay to ensure the transition applies
    const timer = setTimeout(() => setMounted(true), 50);
    return () => clearTimeout(timer);
  }, []);

  // ---- Dynamic colours for threat level ----
  const threatColor =
    threatLevel === 'danger'  ? '#EF4444' :
    threatLevel === 'warning' ? '#F59E0B' :
    '#10B981'; // safe (emerald green)

  // ---- Underwater glass background style ----
  const barStyle = {
    position: 'sticky',
    top: 0,
    zIndex: 15,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: isMobile ? '10px 16px' : '12px 24px',
    background: 'rgba(8, 37, 62, 0.6)',
    backdropFilter: 'blur(12px)',
    borderBottom: '1px solid rgba(255,255,255,0.12)',
    boxShadow: '0 2px 10px rgba(0,0,0,0.2)',
    // Mount animation: slide down + fade
    transform: mounted ? 'translateY(0)' : 'translateY(-10px)',
    opacity: mounted ? 1 : 0,
    transition: 'transform 0.35s ease, opacity 0.35s ease',
  };

  // ---- Container for rings with optional saving pulse ----
  const ringWrapperStyle = (pulse) => ({
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: 4,
    animation: pulse ? 'savingPulse 1.2s ease-in-out infinite' : 'none',
    // Additional subtle scaling for non‑pulse state on hover is handled by the ring itself
  });

  // ---- Inject saving pulse keyframes safely on mount, clean up on unmount ----
  useEffect(() => {
    const styleEl = document.createElement('style');
    styleEl.textContent = `
      @keyframes savingPulse {
        0%, 100% { transform: scale(1); }
        50%      { transform: scale(1.04); }
      }
    `;
    document.head.appendChild(styleEl);
    return () => {
      document.head.removeChild(styleEl);
    };
  }, []); // run once

  // ---- Render ----
  return (
    <header
      style={barStyle}
      role="banner"
      aria-label="Settings top bar"
    >
      {/* Left side: hamburger (mobile) + rings */}
      <div style={{ display: 'flex', alignItems: 'center', gap: isMobile ? 16 : 24, flex: 1 }}>
        {/* Mobile hamburger toggle */}
        {isMobile && (
          <button
            onClick={onMenuToggle}
            style={{
              background: 'transparent',
              border: 'none',
              padding: 8,
              borderRadius: 8,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              outline: 'none',
            }}
            aria-label={isMobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={isMobileMenuOpen}
          >
            <HamburgerIcon open={isMobileMenuOpen} />
          </button>
        )}

        {/* Profile Completeness Ring */}
        <div style={ringWrapperStyle(isSaving)}>
          <ProgressRing
            value={profileCompleteness}
            label="Profile"
            size={isMobile ? 50 : 60}
            strokeWidth={5}
            animated={mounted} // only animate after mount
          />
        </div>

        {/* Security Score Ring */}
        <div style={ringWrapperStyle(false)}>
          <ProgressRing
            value={securityScore}
            label="Security"
            size={isMobile ? 50 : 60}
            strokeWidth={5}
            animated={mounted}
          />
          {/* Threat level indicator */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 4,
              fontSize: 11,
              fontWeight: 600,
              color: threatColor,
              textShadow: `0 0 6px ${threatColor}66`,
              marginTop: 2,
            }}
          >
            <span
              style={{
                width: 8,
                height: 8,
                borderRadius: '50%',
                backgroundColor: threatColor,
                boxShadow: `0 0 6px ${threatColor}`,
              }}
            />
            {threatLevel.charAt(0).toUpperCase() + threatLevel.slice(1)}
          </div>
        </div>
      </div>
    </header>
  );
}

// -----------------------------------------------------------------------------
// 3. Performance optimisation with React.memo (प्रदर्शन अनुकूलन)
// -----------------------------------------------------------------------------
// Only re‑render when any of the displayed values actually change.
// केवल तभी पुनः रेंडर करें जब प्रदर्शित मानों में से कोई वास्तव में बदले।
export default React.memo(SettingsTopBar, (prev, next) => {
  return (
    prev.profileCompleteness === next.profileCompleteness &&
    prev.securityScore === next.securityScore &&
    prev.threatLevel === next.threatLevel &&
    prev.isSaving === next.isSaving &&
    prev.isMobileMenuOpen === next.isMobileMenuOpen &&
    prev.isMobile === next.isMobile
  );
});