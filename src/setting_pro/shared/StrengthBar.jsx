/**
 * =============================================================================
 * StrengthBar.jsx  (v3.0.0 — Ultimate Professional · Pixel‑Perfect Polish)
 * =============================================================================
 * Shared / Reusable Animated Password Strength Bar
 * पुनः प्रयोज्य एनिमेटेड पासवर्ड स्ट्रेंथ बार
 *
 * Purpose (उद्देश्य):
 *   Renders a horizontal strength indicator for a 0‑100 score. It transforms
 *   a raw number into an immediate, beautiful visual feedback using a colour‑
 *   coded gradient fill, a sweeping shimmer on score change, a pulsing glow
 *   at 100 %, and a clean label with custom SVG icons. All calculations are
 *   external (e.g. `AccountsSecurityEngine.checkPasswordStrength`).
 *   यह 0‑100 स्कोर के लिए एक क्षैतिज शक्ति सूचक प्रस्तुत करता है। यह एक
 *   कच्चे नंबर को रंग‑कोडित ग्रेडिएंट भराव, स्कोर बदलने पर एक सर्पीली चमक,
 *   100 % पर एक स्पंदनशील आभा और कस्टम SVG आइकन के साथ स्वच्छ लेबल के
 *   माध्यम से तुरंत सुंदर दृश्य प्रतिक्रिया में बदलता है। सभी गणनाएँ बाहरी हैं।
 *
 * Key Features (मुख्य विशेषताएँ):
 *   - Gradient fill that slides smoothly from red → yellow → green
 *   - Physics‑inspired spring transition for width changes (cubic‑bezier)
 *   - Shimmer sweep (left‑to‑right glossy streak) on every score change
 *   - Pulsating glow when score = 100 (perfect strength)
 *   - Professional SVG icons instead of emojis (warning / lightning / check)
 *   - Multiple size variants (sm, md, lg)
 *   - Fully accessible (role="progressbar", aria‑valuenow, aria‑valuetext)
 *   - Respects `animated={false}` for low‑end devices (no motion)
 *   - Disabled state reduces opacity and hides interactive indicators
 *   - Clean, self‑contained module – zero external dependencies
 *
 * Usage (उपयोग):
 *   <StrengthBar score={75} />                     // basic
 *   <StrengthBar score={85} label="Password" />    // with custom label
 *   <StrengthBar score={30} showLabel={false} />   // hide strength text
 *   <StrengthBar score={100} size="lg" animated={true} />
 *
 * Author (लेखक)     : Senior Full‑Stack Developer (AI)
 * Created (निर्मित) : 2026-06-01
 * Last Updated       : 2026-06-01 (Ultimate Polish, shimmer refactored)
 * Version (संस्करण)  : 3.0.0
 * =============================================================================
 */

import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';

// -----------------------------------------------------------------------------
// 1. Constants & Configuration (स्थिरांक और कॉन्फ़िगरेशन)
// -----------------------------------------------------------------------------
// All dimensions follow a strict 4‑point grid. The colours are chosen to meet
// WCAG AA contrast requirements on both light and dark backgrounds.
// सभी आयाम सख्त 4‑पॉइंट ग्रिड का पालन करते हैं। रंग हल्के और गहरे दोनों
// पृष्ठभूमियों पर WCAG AA कंट्रास्ट आवश्यकताओं को पूरा करने के लिए चुने गए हैं।

const SIZE_MAP = Object.freeze({
  sm: { width: 200, height: 6 },
  md: { width: 300, height: 8 },
  lg: { width: 400, height: 10 },
});

// Strength brackets and their visual properties
const STRENGTH_LEVELS = Object.freeze([
  { max: 40, label: 'Weak',   labelHi: 'कमजोर',   color: '#DC2626' }, // slightly richer red
  { max: 70, label: 'Medium', labelHi: 'मध्यम',   color: '#D97706' }, // deeper amber
  { max: 100, label: 'Strong', labelHi: 'मजबूत',   color: '#059669' }, // emerald green
]);

// Shimmer configuration
const SHIMMER_DURATION_MS = 500;      // sweep duration
const SHIMMER_RESET_DELAY_MS = 100;   // brief pause before resetting position

// Glow pulse duration (for score = 100)
const GLOW_PULSE_DURATION_MS = 1500;

// -----------------------------------------------------------------------------
// 2. Helper Functions (सहायक फंक्शन)
// -----------------------------------------------------------------------------

/**
 * Returns the strength level object based on the clamped score.
 * क्लैम्प्ड स्कोर के आधार पर स्ट्रेंथ लेवल ऑब्जेक्ट लौटाता है।
 */
function getStrengthLevel(score) {
  for (const level of STRENGTH_LEVELS) {
    if (score <= level.max) return level;
  }
  return STRENGTH_LEVELS[STRENGTH_LEVELS.length - 1];
}

/**
 * Clamps a value between 0 and 100 and rounds to integer.
 * किसी मान को 0 और 100 के बीच सीमित करता है और पूर्णांक में बदलता है।
 */
function clampScore(value) {
  if (typeof value !== 'number' || Number.isNaN(value)) return 0;
  return Math.min(100, Math.max(0, Math.round(value)));
}

/**
 * Simple debounce helper (used internally for shimmer cleanup).
 * सरल डिबाउंस सहायक (शिमर सफाई के लिए आंतरिक रूप से उपयोग)।
 */
function useDebounce(callback, delay) {
  const timerRef = useRef(null);
  return useCallback((...args) => {
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => callback(...args), delay);
  }, [callback, delay]);
}

// -----------------------------------------------------------------------------
// 3. Custom SVG Icons (कस्टम SVG आइकन) – tiny, clean, scalable
// -----------------------------------------------------------------------------
const WarningIcon = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#DC2626" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
    <line x1="12" y1="9" x2="12" y2="13" />
    <line x1="12" y1="17" x2="12.01" y2="17" />
  </svg>
);

const LightningIcon = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#D97706" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
  </svg>
);

const CheckIcon = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#059669" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="20 6 9 17 4 12" />
  </svg>
);

// -----------------------------------------------------------------------------
// 4. Main Component (मुख्य कम्पोनेंट)
// -----------------------------------------------------------------------------
function StrengthBar({
  score = 0,
  label,
  showLabel = true,
  animated = true,
  size = 'md',
  className = '',
  disabled = false,
}) {
  // Clamp score / स्कोर सीमित करें
  const safeScore = clampScore(score);

  // Refs / रेफरेंस
  const prevScoreRef = useRef(safeScore);
  const shimmerRef = useRef(null);         // pointer to the shimmer element
  const shimmerResetTimerRef = useRef(null);

  // Shimmer position state (using transition, not animation)
  // शिमर स्थिति स्थिति (एनीमेशन नहीं, ट्रांज़िशन का उपयोग)
  const [shimmerLeft, setShimmerLeft] = useState(0);   // 0 = start, 1 = end
  const [isShimmering, setIsShimmering] = useState(false);

  // -------------------------------------------------------------------------
  // 4a. Handle score change → trigger shimmer sweep (स्कोर बदलने पर शिमर चलाएं)
  // -------------------------------------------------------------------------
  useEffect(() => {
    if (!animated || disabled) return;
    if (prevScoreRef.current === safeScore) return;

    // Cancel any pending reset / किसी भी लंबित रीसेट को रद्द करें
    if (shimmerResetTimerRef.current) clearTimeout(shimmerResetTimerRef.current);

    // Step 1: instantly move shimmer to left edge (no transition)
    // चरण 1: शिमर को तुरंत बाएं किनारे पर ले जाएं (कोई ट्रांज़िशन नहीं)
    setShimmerLeft(0);
    setIsShimmering(true);  // enable transition

    // Force layout reflow so the browser registers the starting position
    // ब्राउज़र प्रारंभिक स्थिति दर्ज करे, इसके लिए लेआउट रीफ़्लो को बाध्य करें
    if (shimmerRef.current) {
      void shimmerRef.current.offsetWidth; // trigger reflow
    }

    // Step 2: move shimmer to right edge with transition
    // चरण 2: शिमर को ट्रांज़िशन के साथ दाएं किनारे पर ले जाएं
    setShimmerLeft(1);

    // After the sweep completes, reset shimmer to left WITHOUT transition
    // झाड़ू पूरा होने के बाद, बिना ट्रांज़िशन के शिमर को बाएं रीसेट करें
    shimmerResetTimerRef.current = setTimeout(() => {
      setIsShimmering(false);   // removes transition, position snaps back to 0
      setShimmerLeft(0);        // explicitly reset
    }, SHIMMER_DURATION_MS + SHIMMER_RESET_DELAY_MS);

    prevScoreRef.current = safeScore;

    return () => {
      if (shimmerResetTimerRef.current) clearTimeout(shimmerResetTimerRef.current);
    };
  }, [safeScore, animated, disabled]);

  // Cleanup on unmount / अनमाउंट पर सफाई
  useEffect(() => {
    return () => {
      if (shimmerResetTimerRef.current) clearTimeout(shimmerResetTimerRef.current);
    };
  }, []);

  // -------------------------------------------------------------------------
  // 4b. Derived values (व्युत्पन्न मान)
  // -------------------------------------------------------------------------
  const strengthLevel = useMemo(() => getStrengthLevel(safeScore), [safeScore]);
  const { width: barWidth, height: barHeight } = SIZE_MAP[size] || SIZE_MAP.md;
  const isPerfect = safeScore === 100;

  // Shimmer style: transform based on shimmerLeft, transition only when isShimmering
  // शिमर शैली: shimmerLeft के आधार पर ट्रांसफ़ॉर्म, केवल तभी ट्रांज़िशन जब isShimmering हो
  const shimmerTransform = `translateX(${(shimmerLeft * 100) - 100}%)`; // start -100%, end 0%
  const shimmerTransition = isShimmering && animated
    ? `transform ${SHIMMER_DURATION_MS}ms ease-in-out`
    : 'none';

  // Glow pulse animation when score is 100
  const glowPulseStyle = isPerfect && animated
    ? {
        animation: `strengthGlowPulse ${GLOW_PULSE_DURATION_MS}ms ease-in-out infinite`,
        boxShadow: `0 0 8px ${strengthLevel.color}`,
      }
    : {};

  // Icon selection
  const IconComponent = safeScore <= 40 ? WarningIcon : safeScore <= 70 ? LightningIcon : CheckIcon;

  // -------------------------------------------------------------------------
  // 4c. Render (रेंडर)
  // -------------------------------------------------------------------------
  return (
    <div
      className={`strength-bar ${className}`}
      style={{
        display: 'inline-flex',
        flexDirection: 'column',
        gap: '4px',
        width: barWidth,
        opacity: disabled ? 0.5 : 1,
        transition: 'opacity 0.2s',
      }}
      role="progressbar"
      aria-valuenow={safeScore}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuetext={strengthLevel.label}
      aria-label={label || 'Password strength'}
    >
      {/* Label (e.g., "Password Strength") */}
      {label && (
        <span style={{ fontSize: '13px', color: '#64748B', fontWeight: 500, lineHeight: 1.2 }}>
          {label}
        </span>
      )}

      {/* Visual track */}
      <div
        style={{
          width: '100%',
          height: barHeight,
          borderRadius: barHeight / 2,
          backgroundColor: '#E2E8F0',
          overflow: 'hidden',
          position: 'relative',
          boxShadow: 'inset 0 1px 3px rgba(0,0,0,0.1)',
        }}
      >
        {/* Filled bar (gradient) */}
        <div
          style={{
            position: 'absolute',
            left: 0,
            top: 0,
            height: '100%',
            width: `${safeScore}%`,
            background: 'linear-gradient(to right, #DC2626 0%, #D97706 50%, #059669 100%)',
            borderRadius: barHeight / 2,
            // Spring curve for natural-feeling width change
            transition: animated
              ? 'width 0.5s cubic-bezier(0.34, 1.56, 0.64, 1), box-shadow 0.3s ease'
              : 'none',
            ...glowPulseStyle,
          }}
        >
          {/* Shimmer streak (glossy highlight) */}
          <div
            ref={shimmerRef}
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              width: '100%',
              height: '100%',
              background: 'linear-gradient(to right, transparent 0%, rgba(255,255,255,0.5) 30%, rgba(255,255,255,0.8) 50%, rgba(255,255,255,0.5) 70%, transparent 100%)',
              transform: shimmerTransform,
              transition: shimmerTransition,
              pointerEvents: 'none',
              borderRadius: barHeight / 2,
              // Add a subtle blur to the streak for a premium glass effect
              filter: 'blur(1px)',
            }}
          />
        </div>
      </div>

      {/* Strength label + icon */}
      {showLabel && (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '4px',
            fontSize: '13px',
            color: strengthLevel.color,
            fontWeight: 600,
            lineHeight: 1,
          }}
        >
          <IconComponent />
          <span>{strengthLevel.label}</span>
        </div>
      )}

      {/* Inline keyframes for the glow pulse */}
      <style>
        {`
          @keyframes strengthGlowPulse {
            0%, 100% { box-shadow: 0 0 4px ${strengthLevel.color}; }
            50%      { box-shadow: 0 0 14px ${strengthLevel.color}; }
          }
        `}
      </style>
    </div>
  );
}

// -----------------------------------------------------------------------------
// 5. Export with React.memo (only re‑render on relevant prop changes)
// -----------------------------------------------------------------------------
export default React.memo(StrengthBar, (prev, next) => {
  return (
    prev.score === next.score &&
    prev.label === next.label &&
    prev.showLabel === next.showLabel &&
    prev.animated === next.animated &&
    prev.size === next.size &&
    prev.disabled === next.disabled &&
    prev.className === next.className
  );
});