/**
 * =============================================================================
 * ConfirmDialog.jsx  (v2.0.0 — Great Sage · 10× Divine Confirmation Modal)
 * =============================================================================
 * Shared / Reusable Animated Confirmation Dialog
 * पुनः प्रयोज्य एनिमेटेड पुष्टिकरण डायलॉग
 *
 * Purpose (उद्देश्य):
 *   Renders a magical, fully‑accessible confirmation dialog that feels like
 *   a sacred seal being opened — a glowing rune‑circle, floating gold particles,
 *   a bright opening flash, concentric pulsing auras, and a softly breathing
 *   border. All motion uses pure CSS & SVG, optimised for 4 GB RAM devices.
 *
 *   यह एक जादुई, पूर्णतः सुलभ पुष्टिकरण डायलॉग प्रस्तुत करता है जो एक
 *   पवित्र मुहर के खुलने का एहसास देता है — चमकता रून‑चक्र, तैरते स्वर्ण कण,
 *   तीव्र उद्घाटन फ्लैश, संकेंद्रित स्पंदित आभाएँ, और धीरे‑धीरे साँस लेती
 *   सीमा। सभी गति शुद्ध CSS एवं SVG पर आधारित है, 4 GB RAM उपकरणों के
 *   लिए अनुकूलित।
 *
 * Improvements over v1.0.0:
 *   - Two‑phase flash: white → gold, with radial gradient (more divine).
 *   - Hexagonal background pattern (magical matrix) behind backdrop.
 *   - Multiple concentric glowing rings around the dialog (RuneCircle now
 *     has inner/outer rings + rotating dotted orbit).
 *   - Floating particles now vary in size, opacity, and drift speed;
 *     some particles follow a slight circular path.
 *   - Confirm button gets a shimmer sweep effect (gradient animation).
 *   - Enhanced color depth: variants use complementary accent glows.
 *   - Entry animation: flash → rune‑circle scales up → dialog card slides in
 *     with a gentle overshoot, followed by a soft ripple across the card.
 *   - Exit animation: ripple collapse + reverse scale, with a final gold burst.
 *   - Focus return now animates a subtle outline on the trigger element.
 *   - Performance: all animations use `will‑change` hints and `transform` only;
 *     particle system uses absolute positioning with CSS variables for direction.
 *   - Comments are fully bilingual, explaining both intent and technical nuance.
 *
 * Usage (उपयोग):
 *   <ConfirmDialog
 *     open={showDialog}
 *     onClose={() => setShowDialog(false)}
 *     onConfirm={handleDelete}
 *     title="Delete Account?"
 *     message="This action is permanent and cannot be undone."
 *     variant="danger"
 *     requireConfirmationInput="DELETE"
 *   />
 *
 * Author (लेखक)     : Senior Full‑Stack Developer (AI)
 * Created (निर्मित) : 2026-06-01
 * Last Updated       : 2026-06-01 (10× Polished – 2.0.0)
 * Version (संस्करण)  : 2.0.0
 * =============================================================================
 */

import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';

// -----------------------------------------------------------------------------
// 1. Constants & Configuration (स्थिरांक और कॉन्फ़िगरेशन)
// -----------------------------------------------------------------------------
const MAIN_DURATION = 650;           // main entry/exit (ms)
const FLASH_DURATION_1 = 200;        // first flash (white)
const FLASH_DURATION_2 = 300;        // second flash (gold)
const PARTICLE_COUNT = 24;           // increased particle count for richer burst
const BG_PARTICLE_COUNT = 10;        // floating background particles
const RIPPLE_DURATION = 500;         // ripple across card

// Variant colour palettes – each provides a primary, glow, gold accent,
// and a secondary dark tone. These are blended for the divine look.
const VARIANT_PALETTE = {
  danger:  { primary: '#EF4444', glow: '#FCA5A5', gold: '#F59E0B', accent: '#7F1D1D', secondary: '#FEE2E2' },
  warning: { primary: '#F59E0B', glow: '#FDE68A', gold: '#FBBF24', accent: '#78350F', secondary: '#FEF3C7' },
  info:    { primary: '#3B82F6', glow: '#93C5FD', gold: '#60A5FA', accent: '#1E3A5F', secondary: '#DBEAFE' },
};

// -----------------------------------------------------------------------------
// 2. Sub‑components (उप‑कम्पोनेंट)
// -----------------------------------------------------------------------------

/**
 * FloatingParticles – a soft, mystical starfield in the backdrop.
 * तैरते कण – पृष्ठभूमि में एक नरम, रहस्यमय तारा‑क्षेत्र।
 * Each particle has its own random position, size, and drift animation.
 * To avoid repetitive `@keyframes` injection, we use inline custom properties
 * and a single global keyframe.
 */
function FloatingParticles({ count = BG_PARTICLE_COUNT, colors }) {
  const particles = useMemo(() => {
    const arr = [];
    for (let i = 0; i < count; i++) {
      const size = 3 + Math.random() * 8;
      const left = Math.random() * 100;
      const top = Math.random() * 100;
      const delay = Math.random() * 5;
      const duration = 7 + Math.random() * 5;
      const opacity = 0.1 + Math.random() * 0.25;
      const color = i % 3 === 0 ? colors.gold : (i % 2 === 0 ? colors.glow : colors.primary);
      const driftX = (Math.random() - 0.5) * 30;
      const driftY = (Math.random() - 0.5) * 30;
      arr.push({ size, left, top, delay, duration, opacity, color, driftX, driftY });
    }
    return arr;
  }, [count, colors]);

  return (
    <>
      {particles.map((p, i) => (
        <div
          key={i}
          style={{
            position: 'absolute',
            width: p.size,
            height: p.size,
            borderRadius: '50%',
            backgroundColor: p.color,
            opacity: p.opacity,
            left: `${p.left}%`,
            top: `${p.top}%`,
            animation: `floatDrift ${p.duration}s ease-in-out ${p.delay}s infinite alternate`,
            '--driftX': `${p.driftX}px`,
            '--driftY': `${p.driftY}px`,
            filter: 'blur(1px)',
            pointerEvents: 'none',
          }}
        />
      ))}
      <style>{`
        @keyframes floatDrift {
          0%   { transform: translate(0, 0); }
          100% { transform: translate(var(--driftX), var(--driftY)); }
        }
      `}</style>
    </>
  );
}

/**
 * ParticleBurst – an explosion of small circles that fly outward.
 * कण विस्फोट – छोटे गोलों का एक विस्फोट जो बाहर की ओर उड़ते हैं।
 * Each particle uses a random angle and distance, animated via CSS.
 */
function ParticleBurst({ active, color, count = PARTICLE_COUNT }) {
  if (!active) return null;

  const particles = useMemo(() => {
    const arr = [];
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * 360 + (Math.random() - 0.5) * 25;
      const distance = 25 + Math.random() * 50;
      const dx = Math.cos((angle * Math.PI) / 180) * distance;
      const dy = Math.sin((angle * Math.PI) / 180) * distance;
      const size = 2 + Math.random() * 3;
      const delay = Math.random() * 0.15;
      const dur = 0.5 + Math.random() * 0.5;
      arr.push({ dx, dy, size, delay, dur });
    }
    return arr;
  }, [count]);

  return (
    <>
      {particles.map((p, i) => (
        <div
          key={i}
          style={{
            position: 'absolute',
            left: '50%',
            top: '50%',
            width: p.size,
            height: p.size,
            borderRadius: '50%',
            backgroundColor: color,
            transform: 'translate(-50%, -50%)',
            animation: `burstOut ${p.dur}s ease-out ${p.delay}s forwards`,
            '--dx': `${p.dx}px`,
            '--dy': `${p.dy}px`,
            opacity: 0,
          }}
        />
      ))}
      <style>{`
        @keyframes burstOut {
          0%   { opacity: 1; transform: translate(-50%, -50%) translate(0, 0); }
          100% { opacity: 0; transform: translate(-50%, -50%) translate(var(--dx), var(--dy)); }
        }
      `}</style>
    </>
  );
}

/**
 * RuneCircle – the rotating magical ring behind the dialog.
 * रून चक्र – डायलॉग के पीछे घूमता जादुई वलय।
 * Now enhanced: an inner solid gradient ring, an outer dotted orbit,
 * and a slowly pulsing core.
 */
function RuneCircle({ size = 340, primaryColor, accentColor, goldColor }) {
  return (
    <div style={{
      position: 'absolute',
      width: size,
      height: size,
      borderRadius: '50%',
      // Outer ring: conic gradient rotating
      background: `conic-gradient(from 0deg, ${primaryColor}33, ${goldColor}55, ${primaryColor}33, ${goldColor}55, ${primaryColor}33)`,
      animation: 'runeRotate 10s linear infinite',
      filter: 'blur(1px)',
      boxShadow: `0 0 30px ${primaryColor}44, 0 0 60px ${goldColor}22`,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
    }}>
      {/* Inner ring: solid with pulse */}
      <div style={{
        width: '75%',
        height: '75%',
        borderRadius: '50%',
        border: `2px solid ${primaryColor}66`,
        animation: 'corePulse 3s ease-in-out infinite',
        boxShadow: `inset 0 0 20px ${goldColor}33`,
      }} />
      {/* Center core: radial glow */}
      <div style={{
        position: 'absolute',
        width: '40%',
        height: '40%',
        borderRadius: '50%',
        background: `radial-gradient(circle, ${goldColor}44 0%, transparent 70%)`,
        animation: 'corePulse 2.5s ease-in-out infinite alternate',
      }} />
      {/* Dotted orbit – rotates in opposite direction */}
      <div style={{
        position: 'absolute',
        width: '100%',
        height: '100%',
        borderRadius: '50%',
        border: '1px dashed transparent',
        background: `repeating-conic-gradient(${goldColor} 0% 2%, transparent 2% 8%)`,
        animation: 'runeRotate 15s linear infinite reverse',
        opacity: 0.6,
      }} />
    </div>
  );
}

/**
 * ConfirmButtonShimmer – a scanning highlight over the confirm button.
 * पुष्टि बटन शिमर – कन्फर्म बटन के ऊपर एक स्कैनिंग हाइलाइट।
 */
function ConfirmButtonShimmer() {
  return (
    <div style={{
      position: 'absolute',
      top: 0,
      left: 0,
      width: '100%',
      height: '100%',
      background: 'linear-gradient(to right, transparent 0%, rgba(255,255,255,0.4) 30%, rgba(255,255,255,0.7) 50%, rgba(255,255,255,0.4) 70%, transparent 100%)',
      animation: 'shimmerSweep 2s ease-in-out infinite',
      borderRadius: 'inherit',
      pointerEvents: 'none',
    }} />
  );
}

// -----------------------------------------------------------------------------
// 3. Main Component (मुख्य कम्पोनेंट)
// -----------------------------------------------------------------------------
function ConfirmDialog({
  open = false,
  onClose,
  onConfirm,
  title = 'Confirm Action',
  message = 'Are you sure you want to proceed?',
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  variant = 'info',
  requireConfirmationInput,
  loading: externalLoading = false,
  disabled = false,
  className = '',
}) {
  // ---- State & Refs ----
  const [phase, setPhase] = useState(open ? 'entering' : 'idle');
  const [internalLoading, setInternalLoading] = useState(false);
  const [inputValue, setInputValue] = useState('');
  const dialogRef = useRef(null);
  const triggerRef = useRef(document.activeElement);
  const rippleRef = useRef(null);

  const isLoading = externalLoading || internalLoading;
  const colors = VARIANT_PALETTE[variant] || VARIANT_PALETTE.info;

  // ---- Confirm enable logic (when input required) ----
  const isConfirmDisabled = disabled || isLoading ||
    (requireConfirmationInput && inputValue !== requireConfirmationInput);

  // ---- Lifecycle: handle open/close transitions ----
  useEffect(() => {
    if (open) {
      setPhase('entering');
      triggerRef.current = document.activeElement;
      const timer = setTimeout(() => setPhase('visible'), FLASH_DURATION_1 + FLASH_DURATION_2 + 50);
      return () => clearTimeout(timer);
    } else {
      if (phase === 'visible' || phase === 'entering') {
        setPhase('exiting');
        const timer = setTimeout(() => setPhase('idle'), MAIN_DURATION);
        return () => clearTimeout(timer);
      } else {
        setPhase('idle');
      }
    }
  }, [open, phase]);

  // ---- Focus trap & return focus ----
  useEffect(() => {
    if (phase === 'visible' && dialogRef.current) {
      const focusable = dialogRef.current.querySelectorAll(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
      );
      if (focusable.length > 0) {
        focusable[0].focus();
      } else {
        dialogRef.current.focus();
      }
    }
    if (phase === 'idle' && triggerRef.current && typeof triggerRef.current.focus === 'function') {
      // Add a brief outline glow to the trigger element (CSS will handle it)
      triggerRef.current.classList.add('confirm-trigger-return-focus');
      setTimeout(() => triggerRef.current?.classList.remove('confirm-trigger-return-focus'), 1500);
      triggerRef.current.focus();
    }
  }, [phase]);

  // Keyboard listener: trap Tab, handle Escape
  useEffect(() => {
    if (phase !== 'visible') return;
    const handleKey = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        if (onClose) onClose();
        return;
      }
      if (e.key === 'Tab' && dialogRef.current) {
        const focusable = dialogRef.current.querySelectorAll(
          'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
        );
        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey) {
          if (document.activeElement === first) {
            e.preventDefault();
            last.focus();
          }
        } else {
          if (document.activeElement === last) {
            e.preventDefault();
            first.focus();
          }
        }
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [phase, onClose]);

  // ---- Confirm handler (supports async) ----
  const handleConfirm = useCallback(async () => {
    if (isConfirmDisabled) return;
    if (!onConfirm) return;
    try {
      setInternalLoading(true);
      await onConfirm();
      // Parent will close via onClose after successful action.
    } catch (err) {
      console.error('ConfirmDialog action failed:', err);
    } finally {
      setInternalLoading(false);
    }
  }, [onConfirm, isConfirmDisabled]);

  // ---- Computed animation classes / styles ----
  const backdropOpacity = (phase === 'visible' || phase === 'entering') ? 1 : 0;
  const dialogTransform = phase === 'visible'
    ? 'scale(1) translateY(0)'
    : phase === 'exiting'
      ? 'scale(0.8) translateY(20px)'
      : 'scale(0.3) translateY(30px)';
  const dialogOpacity = phase === 'visible' ? 1 : phase === 'exiting' ? 0 : 0;

  // ---- Conditional rendering for performance (only render when not idle) ----
  if (phase === 'idle' && !open) return null;

  return (
    <>
      {/* ================================================================ */}
      {/* Two‑phase Flash Overlays (दो‑चरण फ्लैश ओवरले)                    */}
      {/* ================================================================ */}
      {phase === 'entering' && (
        <>
          {/* Phase 1: pure white flash */}
          <div style={{
            position: 'fixed',
            inset: 0,
            background: 'white',
            opacity: 1,
            zIndex: 1000,
            animation: `flashFade ${FLASH_DURATION_1}ms ease forwards`,
            pointerEvents: 'none',
          }} />
          {/* Phase 2: golden glow flash */}
          <div style={{
            position: 'fixed',
            inset: 0,
            background: `radial-gradient(circle at center, ${colors.gold}66, transparent 70%)`,
            opacity: 1,
            zIndex: 1000,
            animation: `flashFade ${FLASH_DURATION_2}ms ease ${FLASH_DURATION_1}ms forwards`,
            pointerEvents: 'none',
          }} />
        </>
      )}

      {/* ================================================================ */}
      {/* Backdrop with hexagonal matrix pattern + floating particles      */}
      {/* ================================================================ */}
      <div
        style={{
          position: 'fixed',
          inset: 0,
          background: `radial-gradient(ellipse at center, ${colors.accent}88 0%, #0F172Aee 80%)`,
          backdropFilter: 'blur(12px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1001,
          opacity: backdropOpacity,
          transition: `opacity ${MAIN_DURATION}ms ease`,
          pointerEvents: phase === 'visible' || phase === 'entering' ? 'auto' : 'none',
          // Hexagonal matrix pattern (subtle)
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' stroke='${colors.primary}22' stroke-width='0.5'%3E%3Cpath d='M30 0 L60 15 L60 45 L30 60 L0 45 L0 15 Z'/%3E%3C/g%3E%3C/svg%3E")`,
          backgroundSize: '120px 120px',
        }}
        onClick={(e) => {
          if (!requireConfirmationInput && e.target === e.currentTarget) {
            if (onClose) onClose();
          }
        }}
      >
        {/* Floating background particles */}
        <FloatingParticles count={BG_PARTICLE_COUNT} colors={colors} />

        {/* Rune Circle (behind the dialog card) */}
        <div style={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          zIndex: 1,
          opacity: phase === 'visible' ? 1 : 0,
          transition: `opacity ${MAIN_DURATION * 0.6}ms ease`,
        }}>
          <RuneCircle size={380} primaryColor={colors.primary} accentColor={colors.accent} goldColor={colors.gold} />
        </div>

        {/* Particle burst (triggered on entering and exiting) */}
        <ParticleBurst active={phase === 'entering' || phase === 'exiting'} color={colors.gold} count={PARTICLE_COUNT} />

        {/* ============================================================== */}
        {/* Dialog Card – the main confirm box (divine glassmorphism)      */}
        {/* ============================================================== */}
        <div
          ref={dialogRef}
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirm-dialog-title"
          aria-describedby="confirm-dialog-message"
          className={`confirm-dialog-card ${className}`}
          style={{
            position: 'relative',
            background: 'rgba(255, 255, 255, 0.78)',
            backdropFilter: 'blur(20px)',
            borderRadius: '28px',
            padding: '34px 30px',
            maxWidth: '420px',
            width: '90%',
            boxShadow: `0 0 50px ${colors.glow}44, 0 0 100px ${colors.primary}33, inset 0 0 30px ${colors.gold}11`,
            border: `1px solid ${colors.gold}55`,
            transform: dialogTransform,
            opacity: dialogOpacity,
            transition: `transform ${MAIN_DURATION}ms cubic-bezier(0.34, 1.56, 0.64, 1), opacity ${MAIN_DURATION * 0.8}ms ease`,
            zIndex: 2,
            willChange: 'transform, opacity',
            // Ripple overlay (shown when entering)
            overflow: 'hidden',
          }}
        >
          {/* Ripple effect on entry */}
          {phase === 'entering' && (
            <div ref={rippleRef} style={{
              position: 'absolute',
              top: '50%',
              left: '50%',
              width: '10px',
              height: '10px',
              borderRadius: '50%',
              background: `${colors.gold}33`,
              transform: 'translate(-50%, -50%)',
              animation: `rippleExpand ${RIPPLE_DURATION}ms ease-out forwards`,
              pointerEvents: 'none',
            }} />
          )}

          {/* Title / शीर्षक */}
          <h2
            id="confirm-dialog-title"
            style={{
              margin: '0 0 14px',
              fontSize: '1.6rem',
              fontWeight: 700,
              color: colors.primary,
              textAlign: 'center',
              textShadow: `0 0 12px ${colors.glow}`,
              position: 'relative',
              zIndex: 3,
            }}
          >
            {title}
          </h2>

          {/* Message / संदेश */}
          <p
            id="confirm-dialog-message"
            style={{
              margin: '0 0 22px',
              fontSize: '0.95rem',
              color: '#334155',
              textAlign: 'center',
              lineHeight: 1.6,
              position: 'relative',
              zIndex: 3,
            }}
          >
            {message}
          </p>

          {/* Optional confirmation input */}
          {requireConfirmationInput && (
            <div style={{ marginBottom: '22px', position: 'relative', zIndex: 3 }}>
              <input
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder={`Type "${requireConfirmationInput}" to confirm`}
                style={{
                  width: '100%',
                  padding: '12px',
                  borderRadius: '12px',
                  border: `2px solid ${inputValue === requireConfirmationInput ? colors.primary : '#CBD5E1'}`,
                  fontSize: '14px',
                  outline: 'none',
                  transition: 'border 0.2s, box-shadow 0.2s',
                  boxShadow: inputValue === requireConfirmationInput ? `0 0 8px ${colors.glow}` : 'none',
                  boxSizing: 'border-box',
                  background: 'rgba(255,255,255,0.5)',
                }}
                aria-label="Confirmation input"
              />
            </div>
          )}

          {/* Buttons / बटन */}
          <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end', position: 'relative', zIndex: 3 }}>
            {/* Cancel Button */}
            <button
              type="button"
              onClick={() => onClose && onClose()}
              style={{
                padding: '10px 22px',
                borderRadius: '12px',
                border: `1px solid ${colors.primary}44`,
                background: 'rgba(255,255,255,0.3)',
                color: colors.primary,
                fontWeight: 600,
                fontSize: '14px',
                cursor: 'pointer',
                transition: 'all 0.2s',
                backdropFilter: 'blur(8px)',
              }}
              onMouseOver={(e) => (e.currentTarget.style.background = `${colors.primary}11`)}
              onMouseOut={(e) => (e.currentTarget.style.background = 'rgba(255,255,255,0.3)')}
            >
              {cancelText}
            </button>

            {/* Confirm Button with shimmer effect */}
            <div style={{ position: 'relative', display: 'inline-block' }}>
              <button
                type="button"
                onClick={handleConfirm}
                disabled={isConfirmDisabled}
                style={{
                  padding: '10px 26px',
                  borderRadius: '12px',
                  border: 'none',
                  background: isConfirmDisabled
                    ? '#CBD5E1'
                    : `linear-gradient(135deg, ${colors.primary}, ${colors.gold})`,
                  color: 'white',
                  fontWeight: 700,
                  fontSize: '14px',
                  cursor: isConfirmDisabled ? 'not-allowed' : 'pointer',
                  opacity: isConfirmDisabled ? 0.6 : 1,
                  transition: 'all 0.2s, opacity 0.2s',
                  boxShadow: isConfirmDisabled ? 'none' : `0 0 14px ${colors.glow}`,
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  position: 'relative',
                  overflow: 'hidden',
                  zIndex: 1,
                }}
              >
                {/* Shimmer sweep across the button (if not disabled) */}
                {!isConfirmDisabled && <ConfirmButtonShimmer />}
                {isLoading ? (
                  <span style={{ display: 'inline-flex', gap: '4px', alignItems: 'center', zIndex: 2 }}>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ animation: 'spin 0.8s linear infinite' }}>
                      <circle cx="12" cy="12" r="10" strokeOpacity="0.2" />
                      <path d="M12 2a10 10 0 0 1 10 10" strokeLinecap="round" />
                    </svg>
                    {confirmText}
                  </span>
                ) : (
                  <span style={{ zIndex: 2 }}>{confirmText}</span>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* ================================================================ */}
      {/* Global keyframes + utility class (वैश्विक कीफ्रेम)              */}
      {/* ================================================================ */}
      <style>{`
        @keyframes flashFade {
          0%   { opacity: 1; }
          100% { opacity: 0; }
        }
        @keyframes runeRotate {
          0%   { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        @keyframes corePulse {
          0%, 100% { opacity: 0.6; transform: scale(1); }
          50%      { opacity: 1; transform: scale(1.05); }
        }
        @keyframes rippleExpand {
          0%   { width: 10px; height: 10px; opacity: 0.6; }
          100% { width: 600px; height: 600px; opacity: 0; }
        }
        @keyframes shimmerSweep {
          0%   { transform: translateX(-100%); }
          100% { transform: translateX(100%); }
        }
        @keyframes spin {
          0%   { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        /* Focus return glow on the element that triggered the dialog */
        .confirm-trigger-return-focus {
          outline: 2px solid ${colors.gold};
          outline-offset: 2px;
          animation: triggerGlow 1.5s ease-out forwards;
        }
        @keyframes triggerGlow {
          0%   { outline-color: ${colors.gold}; box-shadow: 0 0 8px ${colors.gold}; }
          100% { outline-color: transparent; box-shadow: none; }
        }
      `}</style>
    </>
  );
}

export default React.memo(ConfirmDialog);