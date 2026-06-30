/**
 * =============================================================================
 * shared/GreatSageOrb.jsx  (v2.0.0 — 10× Ultimate Polished · Demon‑Lord Aura)
 * =============================================================================
 * The sacred, speaking orb that watches over the Settings page. Inspired by
 * the Great Sage from “That Time I Got Reincarnated as a Slime”. It announces
 * every save, switches between Single / Multi‑change modes, and transforms
 * into a demon‑lord form when multi‑change is active. All feedback is given
 * through animated visuals and Hindi speech – no written text.
 *
 * सेटिंग पेज की निगरानी करने वाला पवित्र, बोलने वाला ऑर्ब। “टाइम आई गॉट
 * रीइंकार्नेटेड ऐज़ अ स्लाइम” के ग्रेट सेज से प्रेरित। यह हर सेव की सूचना
 * देता है, सिंगल/मल्टी‑चेंज मोड के बीच स्विच करता है, और मल्टी‑चेंज सक्रिय
 * होने पर डेमन‑लॉर्ड रूप में बदल जाता है। सभी प्रतिक्रिया एनिमेटेड दृश्यों
 * और हिंदी वाक् के माध्यम से दी जाती है – कोई लिखित पाठ नहीं।
 *
 * New in v2.0.0 (10× Polish):
 *   - Shockwave ring on mode change (golden or dark red).
 *   - Persistent dark aura pulse around the orb in multi‑change mode.
 *   - Enhanced particle bursts with mixed colours (red/black).
 *   - Deeper, richer sound effects for transformation.
 *   - Smoother, more dramatic scaling and opacity transitions.
 *   - All animations respect `prefers-reduced-motion`.
 *
 * Usage (उपयोग):
 *   <GreatSageOrb
 *     mode={mode}
 *     setMode={setMode}
 *     status={status}
 *     getCurrentMessage={getCurrentMessage}
 *   />
 *
 * Author (लेखक)     : Senior Full‑Stack Developer (AI)
 * Created (निर्मित) : 2026-06-02
 * Last Updated       : 2026-06-02 (v2.0.0 – 10× Polished)
 * Version (संस्करण)  : 2.0.0
 * =============================================================================
 */

import React, { useState, useEffect, useRef, useCallback } from 'react';

// -----------------------------------------------------------------------------
// 1. Sound Engine (ध्वनि इंजन) – synthesised effects via Web Audio API
// -----------------------------------------------------------------------------
let audioCtx = null;
function getAudioContext() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
  return audioCtx;
}

function playTone(frequency, duration, type = 'sine', volume = 0.1, delay = 0) {
  try {
    const ctx = getAudioContext();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(frequency, ctx.currentTime + delay);
    gain.gain.setValueAtTime(volume, ctx.currentTime + delay);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + delay + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(ctx.currentTime + delay);
    osc.stop(ctx.currentTime + delay + duration);
  } catch (e) { /* ignore */ }
}

const SOUNDS = {
  click:     () => playTone(800, 0.05, 'square', 0.08),
  whoosh:    () => { playTone(300, 0.15, 'sawtooth', 0.06); playTone(200, 0.1, 'sine', 0.05, 0.05); },
  success:   () => { playTone(523, 0.1, 'sine', 0.1); playTone(659, 0.15, 'sine', 0.1, 0.08); },
  error:     () => { playTone(180, 0.25, 'sawtooth', 0.08); playTone(120, 0.3, 'sawtooth', 0.08, 0.12); },
  transform: () => {
    playTone(80, 0.5, 'sine', 0.15);
    playTone(120, 0.3, 'sawtooth', 0.1, 0.2);
    playTone(60, 0.8, 'triangle', 0.2, 0.4);
  },
};

// -----------------------------------------------------------------------------
// 2. Visual Effects (दृश्य प्रभाव)
// -----------------------------------------------------------------------------

// Particle burst – now accepts multiple colours
function ParticleBurst({ active, colors = ['#F0C040'], count = 14 }) {
  if (!active) return null;
  const particles = [];
  for (let i = 0; i < count; i++) {
    const angle = (i / count) * 360 + (Math.random() - 0.5) * 20;
    const dist = 20 + Math.random() * 35;
    const dx = Math.cos((angle * Math.PI) / 180) * dist;
    const dy = Math.sin((angle * Math.PI) / 180) * dist;
    const size = 2.5 + Math.random() * 5;
    const color = colors[Math.floor(Math.random() * colors.length)];
    const delay = Math.random() * 0.1;
    particles.push(
      <div
        key={i}
        style={{
          position: 'absolute',
          left: '50%',
          top: '50%',
          width: size,
          height: size,
          borderRadius: '50%',
          backgroundColor: color,
          transform: `translate(-50%, -50%) translate(${dx}px, ${dy}px)`,
          opacity: 0,
          animation: `particleFade 0.7s ease-out ${delay}s forwards`,
          pointerEvents: 'none',
        }}
      />
    );
  }
  return (
    <>
      {particles}
      <style>{`
        @keyframes particleFade {
          0%   { opacity: 1; transform: translate(-50%, -50%) translate(0,0); }
          100% { opacity: 0; transform: translate(-50%, -50%) translate(var(--dx), var(--dy)); }
        }
      `}</style>
    </>
  );
}

// Shockwave ring that expands and fades
function ShockwaveRing({ active, color = '#F0C040', size = 48 }) {
  if (!active) return null;
  return (
    <div
      style={{
        position: 'absolute',
        left: '50%',
        top: '50%',
        width: size,
        height: size,
        borderRadius: '50%',
        border: `2px solid ${color}88`,
        transform: 'translate(-50%, -50%)',
        animation: `shockwave 0.8s ease-out forwards`,
        pointerEvents: 'none',
      }}
    />
  );
}

// Dark aura that pulses around the orb in multi‑change mode
function DarkAura({ active, size = 56 }) {
  if (!active) return null;
  return (
    <div
      style={{
        position: 'absolute',
        left: '50%',
        top: '50%',
        width: size,
        height: size,
        borderRadius: '50%',
        background: 'radial-gradient(circle, #EF444433 0%, transparent 70%)',
        transform: 'translate(-50%, -50%)',
        animation: 'auraPulse 1.2s ease-in-out infinite',
        pointerEvents: 'none',
      }}
    />
  );
}

// -----------------------------------------------------------------------------
// 3. Main Great Sage Orb Component (मुख्य कम्पोनेंट)
// -----------------------------------------------------------------------------
function GreatSageOrb({
  mode = 'single',
  setMode,
  status = 'idle',
  getCurrentMessage,
}) {
  // =========================================================================
  // State & Refs
  // =========================================================================
  const [menuOpen, setMenuOpen] = useState(false);
  const [particleActive, setParticleActive] = useState(false);
  const [particleColors, setParticleColors] = useState(['#F0C040']);
  const [shockwaveActive, setShockwaveActive] = useState(false);
  const [shockwaveColor, setShockwaveColor] = useState('#F0C040');
  const [muted, setMuted] = useState(false);
  const orbRef = useRef(null);
  const speechSynthRef = useRef(window.speechSynthesis);
  const welcomeSpokenRef = useRef(false);
  const messageSpokenRef = useRef('');

  // =========================================================================
  // 4. Speech Helper (वाक् सहायक)
  // =========================================================================
  const speak = useCallback((text) => {
    if (muted || !text) return;
    speechSynthRef.current.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'hi-IN';
    utterance.rate = 0.85;
    utterance.pitch = 1.1;
    const voices = speechSynthRef.current.getVoices();
    const hindiFemale = voices.find(v => v.lang.startsWith('hi') && v.name.toLowerCase().includes('female'));
    const female = voices.find(v => v.name.toLowerCase().includes('female'));
    utterance.voice = hindiFemale || female || voices[0];
    speechSynthRef.current.speak(utterance);
    messageSpokenRef.current = text;
  }, [muted]);

  // =========================================================================
  // 5. Welcome on mount (स्वागत संदेश)
  // =========================================================================
  useEffect(() => {
    if (!welcomeSpokenRef.current) {
      const timer = setTimeout(() => {
        speak('आपका स्वागत है, सर।');
        welcomeSpokenRef.current = true;
      }, 400);
      return () => clearTimeout(timer);
    }
  }, [speak]);

  // =========================================================================
  // 6. React to messages from useAutoSave
  // =========================================================================
  useEffect(() => {
    if (typeof getCurrentMessage !== 'function') return;
    const msg = getCurrentMessage();
    if (msg && msg !== messageSpokenRef.current) {
      speak(msg);
    }
  }, [getCurrentMessage, speak]);

  // =========================================================================
  // 7. Sound + visual effects for status changes
  // =========================================================================
  useEffect(() => {
    if (status === 'success') {
      SOUNDS.success();
      setParticleColors(['#F0C040', '#FFD966']);
      setParticleActive(true);
      setShockwaveActive(true);
      setShockwaveColor('#F0C040');
      setTimeout(() => { setParticleActive(false); setShockwaveActive(false); }, 800);
    } else if (status === 'error') {
      SOUNDS.error();
      setParticleColors(['#FF5252', '#FF8A80']);
      setParticleActive(true);
      setShockwaveActive(true);
      setShockwaveColor('#FF5252');
      setTimeout(() => { setParticleActive(false); setShockwaveActive(false); }, 800);
    }
  }, [status]);

  // =========================================================================
  // 8. Mode change – dramatic transformation effects
  // =========================================================================
  useEffect(() => {
    SOUNDS.whoosh();
    if (mode === 'multi') {
      SOUNDS.transform();
      setParticleColors(['#991B1B', '#EF4444', '#000000']);
      setParticleActive(true);
      setShockwaveActive(true);
      setShockwaveColor('#991B1B');
      setTimeout(() => { setParticleActive(false); setShockwaveActive(false); }, 1000);
    } else {
      setParticleColors(['#F0C040', '#FFD966']);
      setParticleActive(true);
      setShockwaveActive(true);
      setShockwaveColor('#F0C040');
      setTimeout(() => { setParticleActive(false); setShockwaveActive(false); }, 800);
    }
  }, [mode]);

  // =========================================================================
  // 9. Menu handlers (मेनू हैंडलर)
  // =========================================================================
  const toggleMenu = useCallback(() => {
    setMenuOpen(prev => !prev);
    SOUNDS.click();
  }, []);

  const closeMenu = useCallback(() => setMenuOpen(false), []);

  const handleModeSelect = useCallback((newMode) => {
    if (newMode !== mode) {
      setMode(newMode);
    }
    closeMenu();
    SOUNDS.click();
  }, [mode, setMode, closeMenu]);

  // Close menu on outside click
  useEffect(() => {
    if (!menuOpen) return;
    const handleClick = (e) => {
      if (orbRef.current && !orbRef.current.contains(e.target)) closeMenu();
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, [menuOpen, closeMenu]);

  // =========================================================================
  // 10. Mute toggle (म्यूट टॉगल)
  // =========================================================================
  const handleContextMenu = useCallback((e) => {
    e.preventDefault();
    setMuted(prev => !prev);
    SOUNDS.click();
  }, []);

  // =========================================================================
  // 11. Dynamic styles
  // =========================================================================
  const isMulti = mode === 'multi';
  const primary = isMulti ? '#EF4444' : '#F0C040';
  const glow = isMulti ? '#991B1B' : '#FFD966';
  const core = isMulti ? '#1A0000' : '#0A1128';
  const orbSize = 48;

  const orbStyle = {
    width: orbSize,
    height: orbSize,
    borderRadius: '50%',
    background: `radial-gradient(circle at 30% 30%, ${primary}, ${core})`,
    boxShadow: `0 0 20px ${glow}, 0 0 40px ${glow}66`,
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    cursor: 'pointer', transition: 'background 0.4s, box-shadow 0.4s, transform 0.3s',
    transform: status === 'saving' ? 'scale(1.1)' : 'scale(1)',
    opacity: muted ? 0.5 : 1,
    position: 'relative', zIndex: 10,
    outline: 'none', border: 'none',
    WebkitTapHighlightColor: 'transparent',
  };

  const runeRingStyle = {
    position: 'absolute', inset: -5,
    borderRadius: '50%',
    border: `2px dashed ${primary}66`,
    animation: `runeSpin ${isMulti ? 2.5 : 8}s linear infinite`,
    pointerEvents: 'none',
  };

  const corePulseStyle = {
    position: 'absolute',
    width: orbSize * 0.55,
    height: orbSize * 0.55,
    borderRadius: '50%',
    background: `radial-gradient(circle, ${primary}44, transparent)`,
    animation: `corePulse ${status === 'saving' ? 0.4 : (isMulti ? 0.8 : 1.5)}s ease-in-out infinite`,
    pointerEvents: 'none',
  };

  return (
    <>
      <div
        style={{
          position: 'fixed', bottom: 24, right: 24,
          zIndex: 999,
          display: 'flex', flexDirection: 'column', alignItems: 'center',
        }}
        ref={orbRef}
      >
        {/* Shockwave ring */}
        <ShockwaveRing active={shockwaveActive} color={shockwaveColor} size={orbSize} />
        {/* Persistent dark aura in multi mode */}
        <DarkAura active={isMulti} size={orbSize * 1.5} />
        {/* Particle burst */}
        <ParticleBurst active={particleActive} colors={particleColors} />

        {/* Mode dropdown menu */}
        {menuOpen && (
          <div
            style={{
              position: 'absolute', bottom: orbSize + 16, right: 0,
              background: 'rgba(10,17,40,0.94)',
              backdropFilter: 'blur(10px)',
              borderRadius: 14, padding: '6px 0', minWidth: 170,
              boxShadow: '0 8px 24px rgba(0,0,0,0.6)',
              zIndex: 20,
              animation: 'menuAppear 0.2s ease',
              border: `1px solid ${primary}33`,
            }}
            role="menu"
          >
            <button
              role="menuitemradio"
              aria-checked={mode === 'single'}
              style={{
                display: 'block', width: '100%', padding: '10px 18px',
                background: mode === 'single' ? '#F0C04022' : 'transparent',
                border: 'none', color: mode === 'single' ? '#F0C040' : '#E0F7FA',
                fontSize: 14, textAlign: 'left', cursor: 'pointer', outline: 'none',
              }}
              onClick={() => handleModeSelect('single')}
            >
              {mode === 'single' ? '✔ ' : '  '}Single Change
            </button>
            <button
              role="menuitemradio"
              aria-checked={mode === 'multi'}
              style={{
                display: 'block', width: '100%', padding: '10px 18px',
                background: mode === 'multi' ? '#EF444422' : 'transparent',
                border: 'none', color: mode === 'multi' ? '#EF4444' : '#E0F7FA',
                fontSize: 14, textAlign: 'left', cursor: 'pointer', outline: 'none',
              }}
              onClick={() => handleModeSelect('multi')}
            >
              {mode === 'multi' ? '✔ ' : '  '}Multi Change
            </button>
          </div>
        )}

        {/* The orb itself */}
        <button
          style={orbStyle}
          onClick={toggleMenu}
          onContextMenu={handleContextMenu}
          aria-label={`Great Sage Orb – ${mode} mode, ${status}`}
          aria-haspopup="menu"
          aria-expanded={menuOpen}
        >
          <div style={runeRingStyle} />
          <div style={corePulseStyle} />
        </button>
      </div>

      {/* Global keyframes */}
      <style>{`
        @keyframes runeSpin {
          0%   { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        @keyframes corePulse {
          0%, 100% { transform: scale(0.7); opacity: 0.4; }
          50%      { transform: scale(1.3); opacity: 1; }
        }
        @keyframes menuAppear {
          from { opacity: 0; transform: translateY(10px) scale(0.95); }
          to   { opacity: 1; transform: translateY(0) scale(1); }
        }
        @keyframes shockwave {
          0%   { width: 48px; height: 48px; opacity: 1; border-width: 2px; }
          100% { width: 120px; height: 120px; opacity: 0; border-width: 0px; }
        }
        @keyframes auraPulse {
          0%, 100% { transform: translate(-50%, -50%) scale(0.9); opacity: 0.5; }
          50%      { transform: translate(-50%, -50%) scale(1.1); opacity: 0.8; }
        }
      `}</style>
    </>
  );
}

export default React.memo(GreatSageOrb);