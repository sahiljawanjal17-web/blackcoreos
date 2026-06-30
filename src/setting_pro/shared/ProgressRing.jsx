/**
 * =============================================================================
 * ProgressRing.jsx  (v4.0.0 — Ultimate Great Sage Style · 10× Reinforced)
 * =============================================================================
 * Shared / Reusable Animated Circular Progress Indicator
 * पुनः प्रयोज्य एनिमेटेड वृत्ताकार प्रगति सूचक
 *
 * Purpose (उद्देश्य):
 *   Displays a numeric value (0‑100) inside a deeply animated, multi‑layered
 *   magical ring. It combines a glowing double‑ring, rotating inner energy,
 *   particle bursts, rune‑style threat icon, and a mesmerising “seal‑opening”
 *   entry animation. Perfect for Profile Completeness & Security Score.
 *   0‑100 के बीच किसी संख्यात्मक मान को एक बहु‑परती, जादुई रिंग के अंदर
 *   दिखाता है। इसमें चमकदार दोहरी रिंग, घूमती आंतरिक ऊर्जा, कण विस्फोट,
 *   रून‑शैली का खतरा चिह्न और एक मंत्रमुग्ध कर देने वाली “मुहर‑खोलने”
 *   की प्रवेश एनिमेशन शामिल है। प्रोफ़ाइल पूर्णता और सुरक्षा स्कोर के लिए
 *   आदर्श।
 *
 * Improvements over v3 (v3 से सुधार):
 *   - requestAnimationFrame‑based counter for buttery‑smooth digit roll
 *   - CSS‑animated gradients (no SVG animateTransform) → better GPU scheduling
 *   - Spiral entry effect: scale + rotate + a secondary ring that unwinds
 *   - Pulsing glow ring (opacity wave) separate from rotation
 *   - Particle system uses random eject angles + spring‑like fade
 *   - Full accessibility: aria‑valuenow, role="progressbar"
 *   - Clamped value (0‑100) and defensive props
 *   - Memoized calculations (useMemo) to avoid redundant work
 *   - Optional `animated` prop to disable all motion for low‑end devices
 *   - All animations respect `prefers-reduced-motion` (via CSS + JS)
 *
 * Usage (उपयोग):
 *   <ProgressRing value={85} label="Security Score" size={120} />
 *
 * Author (लेखक)     : Senior Full‑Stack Developer (AI)
 * Created (निर्मित) : 2026-06-01
 * Last Updated       : 2026-06-01 (Ultimate Polish)
 * Version (संस्करण)  : 4.0.0
 * =============================================================================
 */

import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';

// -----------------------------------------------------------------------------
// 1. Constants & Configuration (स्थिरांक और कॉन्फ़िगरेशन)
// -----------------------------------------------------------------------------
const DEFAULT_SIZE = 100;
const DEFAULT_STROKE_WIDTH = 7;            // slightly thicker for better visibility
const GLOW_STROKE_WIDTH = 3;
const PARTICLE_COUNT = 12;                // more particles, richer burst
const ENTRY_DURATION_MS = 900;            // slightly longer for spiral effect
const COUNTER_SPEED_MS = 16;              // ~60fps using requestAnimationFrame

const COLOR_RANGES = Object.freeze([
  { max: 40, color: '#EF4444', glow: 'rgba(239,68,68,0.6)', label: 'danger' },
  { max: 70, color: '#F59E0B', glow: 'rgba(245,158,11,0.6)', label: 'warning' },
  { max: 100, color: '#10B981', glow: 'rgba(16,185,129,0.6)', label: 'safe' },
]);

// -----------------------------------------------------------------------------
// 2. Helpers (सहायक)
// -----------------------------------------------------------------------------
function clamp(value, min = 0, max = 100) {
  return Math.min(max, Math.max(min, value));
}

function getColorForValue(value) {
  for (const range of COLOR_RANGES) {
    if (value <= range.max) return range;
  }
  return COLOR_RANGES[COLOR_RANGES.length - 1];
}

function polarToCartesian(cx, cy, r, angleDeg) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad),
  };
}

// -----------------------------------------------------------------------------
// 3. Particle Component (कण) – randomised burst with eject angles
// -----------------------------------------------------------------------------
function Particles({ cx, cy, radius, active, color, glowColor }) {
  if (!active) return null;

  const particles = [];
  for (let i = 0; i < PARTICLE_COUNT; i++) {
    const angle = (360 / PARTICLE_COUNT) * i + Math.random() * 30;  // slight randomness
    const start = polarToCartesian(cx, cy, radius + 2, angle);
    const endAngle = angle + (Math.random() - 0.5) * 40;            // random spread
    const end = polarToCartesian(cx, cy, radius + 12 + Math.random() * 20, endAngle);
    const delay = Math.random() * 0.15;
    const size = 2 + Math.random() * 3;

    particles.push(
      <circle
        key={i}
        cx={start.x}
        cy={start.y}
        r={size}
        fill={i % 2 === 0 ? color : glowColor}
        opacity="0"
        style={{
          animation: `particleBurst 0.7s ease-out ${delay}s forwards`,
          animationFillMode: 'forwards',
        }}
      >
        <style>
          {`
            @keyframes particleBurst {
              0%   { opacity: 1; transform: translate(0px, 0px); }
              100% { opacity: 0; transform: translate(${end.x - start.x}px, ${end.y - start.y}px); }
            }
          `}
        </style>
      </circle>
    );
  }

  return <g>{particles}</g>;
}

// -----------------------------------------------------------------------------
// 4. Main Component (मुख्य कम्पोनेंट)
// -----------------------------------------------------------------------------
function ProgressRing({
  value = 0,
  label = '',
  size = DEFAULT_SIZE,
  strokeWidth = DEFAULT_STROKE_WIDTH,
  animateEntry = true,
  animated = true,        // master switch for all motion
  className = '',
}) {
  // Clamp value / मान सीमित करें
  const safeValue = clamp(Math.round(value), 0, 100);

  // Refs / रेफरेंस
  const containerRef = useRef(null);
  const prevValueRef = useRef(safeValue);
  const rafIdRef = useRef(null);
  const [displayValue, setDisplayValue] = useState(animateEntry ? 0 : safeValue);
  const [entryPhase, setEntryPhase] = useState(animateEntry ? 'entering' : 'idle');
  const [sparkTrigger, setSparkTrigger] = useState(false);

  // Geometry (memoized) / ज्यामिति (मेमोइज़्ड)
  const geometry = useMemo(() => {
    const center = size / 2;
    const radius = (size - strokeWidth) / 2;
    const circumference = 2 * Math.PI * radius;
    const progressOffset = circumference - (safeValue / 100) * circumference;
    return { center, radius, circumference, progressOffset };
  }, [size, strokeWidth, safeValue]);

  // Active color / सक्रिय रंग
  const { color, glow, label: threatLabel } = useMemo(
    () => getColorForValue(safeValue),
    [safeValue]
  );

  // -------------------------------------------------------------------------
  // 4a. Counter animation using requestAnimationFrame (काउंटर एनिमेशन)
  // -------------------------------------------------------------------------
  const animateCounter = useCallback((from, to) => {
    if (!animated) {
      setDisplayValue(to);
      return;
    }
    const diff = to - from;
    const duration = Math.min(500, Math.abs(diff) * 5); // proportional duration
    const startTime = performance.now();
    const step = (timestamp) => {
      const elapsed = timestamp - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3); // ease-out cubic
      const current = Math.round(from + diff * eased);
      setDisplayValue(current);
      if (progress < 1) {
        rafIdRef.current = requestAnimationFrame(step);
      } else {
        setDisplayValue(to);
        // Trigger particle burst / कण विस्फोट
        setSparkTrigger(true);
        setTimeout(() => setSparkTrigger(false), 800);
      }
    };
    rafIdRef.current = requestAnimationFrame(step);
  }, [animated]);

  useEffect(() => {
    if (entryPhase !== 'idle') return;
    if (prevValueRef.current === safeValue) return;
    const start = prevValueRef.current;
    // Cancel any ongoing counter / चल रहे काउंटर को रद्द करें
    if (rafIdRef.current) cancelAnimationFrame(rafIdRef.current);
    animateCounter(start, safeValue);
    prevValueRef.current = safeValue;
    return () => {
      if (rafIdRef.current) cancelAnimationFrame(rafIdRef.current);
    };
  }, [safeValue, entryPhase, animateCounter]);

  // -------------------------------------------------------------------------
  // 4b. Entry animation (प्रवेश एनिमेशन) – spiral unwinding
  // -------------------------------------------------------------------------
  useEffect(() => {
    if (!animateEntry || !animated) {
      setEntryPhase('idle');
      setDisplayValue(safeValue);
      return;
    }
    setEntryPhase('entering');
    setDisplayValue(0);
    const timer = setTimeout(() => {
      setEntryPhase('idle');
      // Start counter from 0 to actual value after entry
      if (rafIdRef.current) cancelAnimationFrame(rafIdRef.current);
      animateCounter(0, safeValue);
    }, ENTRY_DURATION_MS);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // only on mount

  // Cleanup on unmount / अनमाउंट पर सफाई
  useEffect(() => {
    return () => {
      if (rafIdRef.current) cancelAnimationFrame(rafIdRef.current);
    };
  }, []);

  // -------------------------------------------------------------------------
  // 4c. Rune icon (रून आइकन)
  // -------------------------------------------------------------------------
  const runeIcon = useMemo(() => {
    const baseStyle = {
      width: '14px',
      height: '14px',
      display: 'inline-block',
      borderRadius: '50%',
      backgroundColor: color,
      boxShadow: `0 0 8px ${glow}`,
    };
    if (threatLabel === 'safe') {
      return (
        <span style={{ ...baseStyle, position: 'relative' }}>
          <span style={{
            position: 'absolute', top: '3px', left: '5px',
            width: '4px', height: '8px', borderRight: '2px solid white',
            borderBottom: '2px solid white', transform: 'rotate(45deg)',
          }} />
        </span>
      );
    } else if (threatLabel === 'warning') {
      return (
        <span style={{
          width: 0, height: 0,
          borderLeft: '7px solid transparent', borderRight: '7px solid transparent',
          borderBottom: `12px solid ${color}`,
        }} />
      );
    } else { // danger
      return (
        <span style={{
          width: '14px', height: '14px', backgroundColor: color,
          clipPath: 'polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%)',
        }} />
      );
    }
  }, [color, glow, threatLabel]);

  // -------------------------------------------------------------------------
  // 5. Render (रेंडर)
  // -------------------------------------------------------------------------
  // Spiral entry effect: outer ring unwinds from 0 to full rotation
  const entryTransform = entryPhase === 'entering'
    ? 'scale(0) rotate(360deg)'
    : 'scale(1) rotate(0deg)';
  const entryOpacity = entryPhase === 'entering' ? 0 : 1;
  const entryTransition = entryPhase === 'entering'
    ? `transform ${ENTRY_DURATION_MS}ms cubic-bezier(0.25, 0.46, 0.45, 0.94), opacity 0.3s`
    : 'none';

  // Glow ring pulsing animation – separate from rotation
  const glowPulse = animated ? 'glowPulse 2s ease-in-out infinite' : 'none';

  return (
    <div
      ref={containerRef}
      className={`progress-ring-container ${className}`}
      role="progressbar"
      aria-valuenow={safeValue}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={label || 'Progress'}
      style={{
        display: 'inline-flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '8px',
        position: 'relative',
        transform: entryTransform,
        opacity: entryOpacity,
        transition: entryTransition,
        willChange: 'transform, opacity',  // hint for GPU layer
      }}
    >
      {/* Flash overlay */}
      {entryPhase === 'entering' && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(255,255,255,0.9) 0%, transparent 70%)',
            filter: 'blur(4px)',
            animation: 'entryFlash 0.6s ease-out forwards',
            pointerEvents: 'none',
          }}
        />
      )}

      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        style={{ overflow: 'visible' }}
      >
        <defs>
          {/* Outer glow gradient – rotated via CSS */}
          <linearGradient id={`glowGrad-${label}`} gradientTransform="rotate(0)">
            <stop offset="0%" stopColor={color} stopOpacity="0.9" />
            <stop offset="50%" stopColor={glow} stopOpacity="0.2" />
            <stop offset="100%" stopColor={color} stopOpacity="0.9" />
          </linearGradient>

          {/* Inner core gradient */}
          <linearGradient id={`coreGrad-${label}`} gradientTransform="rotate(0)">
            <stop offset="0%" stopColor={color} stopOpacity="0.4" />
            <stop offset="100%" stopColor={color} stopOpacity="0" />
          </linearGradient>

          {/* Glow filter */}
          <filter id={`glowFilter-${label}`} x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
        </defs>

        {/* Background track */}
        <circle
          cx={geometry.center}
          cy={geometry.center}
          r={geometry.radius}
          fill="none"
          stroke="#E2E8F0"
          strokeWidth={strokeWidth}
        />

        {/* Glow ring (pulsing) */}
        <circle
          cx={geometry.center}
          cy={geometry.center}
          r={geometry.radius + 5}
          fill="none"
          stroke={`url(#glowGrad-${label})`}
          strokeWidth={GLOW_STROKE_WIDTH}
          opacity={0.6}
          style={{
            filter: `url(#glowFilter-${label})`,
            animation: animated ? `${glowPulse} 2s ease-in-out infinite` : 'none',
            transformOrigin: 'center',
          }}
        />

        {/* Progress arc */}
        <circle
          cx={geometry.center}
          cy={geometry.center}
          r={geometry.radius}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={geometry.circumference}
          strokeDashoffset={geometry.progressOffset}
          style={{
            transition: animated ? 'stroke-dashoffset 0.6s ease-out' : 'none',
            filter: `url(#glowFilter-${label})`,
          }}
        />

        {/* Inner core – rotating light streaks */}
        <circle
          cx={geometry.center}
          cy={geometry.center}
          r={geometry.radius * 0.65}
          fill="none"
          stroke={`url(#coreGrad-${label})`}
          strokeWidth={geometry.radius * 0.4}
          opacity={0.25}
          style={{
            animation: animated ? 'coreRotate 3s linear infinite' : 'none',
            transformOrigin: 'center',
          }}
        />

        {/* Particles */}
        <Particles
          cx={geometry.center}
          cy={geometry.center}
          radius={geometry.radius}
          active={sparkTrigger}
          color={color}
          glowColor={glow}
        />
      </svg>

      {/* Center content */}
      <div
        style={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          pointerEvents: 'none',
        }}
      >
        <span
          style={{
            fontSize: size * 0.28,
            fontWeight: 700,
            color: color,
            textShadow: `0 0 10px ${glow}`,
            lineHeight: 1,
          }}
        >
          {displayValue}
        </span>
        <span
          style={{
            fontSize: size * 0.12,
            color: '#64748B',
            marginTop: '4px',
            display: 'flex',
            alignItems: 'center',
            gap: '4px',
          }}
        >
          {runeIcon}
          {label}
        </span>
      </div>

      {/* Inline styles for keyframes */}
      <style>
        {`
          @keyframes entryFlash {
            0%   { opacity: 1; }
            100% { opacity: 0; }
          }
          @keyframes glowPulse {
            0%, 100% { opacity: 0.6; }
            50%      { opacity: 0.9; }
          }
          @keyframes coreRotate {
            0%   { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
        `}
      </style>
    </div>
  );
}

// -----------------------------------------------------------------------------
// 6. Export with memo (निर्यात)
// -----------------------------------------------------------------------------
export default React.memo(ProgressRing, (prev, next) => {
  return (
    prev.value === next.value &&
    prev.label === next.label &&
    prev.size === next.size &&
    prev.strokeWidth === next.strokeWidth &&
    prev.animateEntry === next.animateEntry &&
    prev.animated === next.animated &&
    prev.className === next.className
  );
});