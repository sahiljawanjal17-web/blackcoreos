// DevCloudHeroHeader.jsx
// STAGE 3 REFINED: Cinematic Futuristic AI Identity Command Center
// Complete quality pass on all 12 review areas.

import React, { useState, useEffect, useRef, useCallback } from 'react';

/**
 * Props:
 *   user: { name, username, email, avatar, level, trustScore, verified, role, accountType }
 *   health: { sync, cloud, security, aiActive, lastSync }
 */
export default function DevCloudHeroHeader({ user, health }) {
  const [mounted, setMounted] = useState(false);
  const [avatarHovered, setAvatarHovered] = useState(false);
  const [orbPhase, setOrbPhase] = useState(0);
  const headerRef = useRef(null);
  const orbRef = useRef(null);
  const animFrameRef = useRef(null);

  // Cinematic staggered mount
  useEffect(() => {
    const timer = setTimeout(() => setMounted(true), 100);
    return () => clearTimeout(timer);
  }, []);

  // Subtle continuous orb phase animation (lightweight JS-driven for smoothness)
  useEffect(() => {
    let start = performance.now();
    const animate = (now) => {
      const elapsed = (now - start) / 1000;
      setOrbPhase(elapsed);
      animFrameRef.current = requestAnimationFrame(animate);
    };
    animFrameRef.current = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animFrameRef.current);
  }, []);

  // Parallax light movement on mouse
  const handleMouseMove = useCallback((e) => {
    if (!headerRef.current) return;
    const rect = headerRef.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    const lightEl = headerRef.current.querySelector('.hero-light-track');
    if (lightEl) {
      lightEl.style.transform = `translate(${x * 20}px, ${y * 20}px)`;
    }
  }, []);

  const handleMouseLeave = useCallback(() => {
    const lightEl = headerRef.current?.querySelector('.hero-light-track');
    if (lightEl) {
      lightEl.style.transform = 'translate(0, 0)';
    }
  }, []);

  return (
    <div
      ref={headerRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        position: 'relative',
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        gap: 'var(--dc-space-5)',
        padding: 'clamp(24px, 4vw, 48px) clamp(20px, 3vw, 40px)',
        background:
          'linear-gradient(135deg, rgba(10,15,25,0.65) 0%, rgba(15,20,30,0.55) 40%, rgba(12,18,28,0.6) 100%)',
        backdropFilter: 'blur(var(--dc-glass-blur-lg)) saturate(var(--dc-glass-saturation))',
        WebkitBackdropFilter: 'blur(var(--dc-glass-blur-lg)) saturate(var(--dc-glass-saturation))',
        border: '1px solid var(--dc-border-default)',
        borderRadius: '24px',
        boxShadow:
          '0 8px 40px rgba(0,0,0,0.55), 0 0 25px rgba(0,240,255,0.08), 0 1px 0 rgba(255,255,255,0.04) inset',
        transition: 'transform 0.5s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.5s, box-shadow 0.4s',
        transform: mounted ? 'translateY(0) scale(1)' : 'translateY(12px) scale(0.98)',
        opacity: mounted ? 1 : 0,
        willChange: 'transform, opacity',
        overflow: 'hidden',
        zIndex: 1,
      }}
    >
      {/* ========== AMBIENT BACKGROUND ELEMENTS ========== */}

      {/* Main ambient glow */}
      <div
        style={{
          position: 'absolute',
          top: '-25%',
          right: '-8%',
          width: 'clamp(300px, 50vw, 500px)',
          height: 'clamp(300px, 50vw, 500px)',
          background:
            'radial-gradient(ellipse, rgba(0,240,255,0.07) 0%, rgba(139,92,246,0.04) 40%, transparent 70%)',
          pointerEvents: 'none',
          animation: 'heroGlowBreath 8s ease-in-out infinite',
        }}
      />

      {/* Secondary purple glow */}
      <div
        style={{
          position: 'absolute',
          bottom: '-30%',
          left: '-5%',
          width: '350px',
          height: '350px',
          background:
            'radial-gradient(circle, rgba(139,92,246,0.06) 0%, transparent 70%)',
          pointerEvents: 'none',
          animation: 'heroGlowBreath 10s ease-in-out infinite 2s',
        }}
      />

      {/* Light tracking element (moves with mouse) */}
      <div
        className="hero-light-track"
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'radial-gradient(ellipse 300px 200px at 50% 50%, rgba(0,240,255,0.04) 0%, transparent 80%)',
          pointerEvents: 'none',
          transition: 'transform 0.6s cubic-bezier(0.25, 0.46, 0.45, 0.94)',
        }}
      />

      {/* Subtle grid overlay */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage:
            'linear-gradient(rgba(255,255,255,0.015) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.015) 1px, transparent 1px)',
          backgroundSize: '40px 40px',
          maskImage: 'radial-gradient(ellipse 70% 70% at 30% 50%, black 30%, transparent 70%)',
          WebkitMaskImage: 'radial-gradient(ellipse 70% 70% at 30% 50%, black 30%, transparent 70%)',
          pointerEvents: 'none',
          opacity: 0.5,
        }}
      />

      {/* ========== LEFT: AI ORB + HOLOGRAPHIC AVATAR ========== */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 'var(--dc-space-4)',
          position: 'relative',
          zIndex: 2,
        }}
      >
        {/* AI Intelligence Orb */}
        <div
          ref={orbRef}
          style={{
            width: 'clamp(48px, 8vw, 64px)',
            height: 'clamp(48px, 8vw, 64px)',
            borderRadius: '50%',
            position: 'relative',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            transform: `translateY(${Math.sin(orbPhase * 0.8) * 4}px)`,
            transition: 'transform 0.3s var(--dc-ease-smooth)',
          }}
        >
          {/* Orb outer glow */}
          <div
            style={{
              position: 'absolute',
              inset: '-8px',
              borderRadius: '50%',
              background: 'radial-gradient(circle, rgba(0,240,255,0.15) 0%, transparent 70%)',
              animation: 'orbGlowPulse 3s ease-in-out infinite',
            }}
          />
          {/* Orb ring */}
          <div
            style={{
              position: 'absolute',
              inset: '-2px',
              borderRadius: '50%',
              border: '1.5px solid rgba(0,240,255,0.25)',
              animation: 'orbRingRotate 8s linear infinite',
            }}
          />
          {/* Orb inner core */}
          <div
            style={{
              width: '100%',
              height: '100%',
              borderRadius: '50%',
              background:
                'radial-gradient(circle at 35% 35%, rgba(0,240,255,0.3) 0%, rgba(139,92,246,0.2) 40%, rgba(10,15,25,0.8) 100%)',
              boxShadow:
                '0 0 25px rgba(0,240,255,0.3), 0 0 50px rgba(139,92,246,0.2), inset 0 0 15px rgba(0,240,255,0.1)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            {/* Inner spark */}
            <svg
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              stroke="rgba(0,240,255,0.9)"
              strokeWidth="1.6"
              style={{
                filter: 'drop-shadow(0 0 4px rgba(0,240,255,0.6))',
                animation: 'orbSparkPulse 2s ease-in-out infinite',
              }}
            >
              <path d="M12 2l2 7 7 2-7 2-2 7-2-7-7-2 7-2 2-7z" />
            </svg>
          </div>
          {/* Orb scanning line */}
          <div
            style={{
              position: 'absolute',
              top: '15%',
              left: '10%',
              right: '10%',
              height: '1px',
              background: 'linear-gradient(90deg, transparent, rgba(0,240,255,0.5), transparent)',
              animation: 'orbScan 4s ease-in-out infinite',
              opacity: 0.6,
            }}
          />
        </div>

        {/* Holographic Avatar */}
        <div
          onMouseEnter={() => setAvatarHovered(true)}
          onMouseLeave={() => setAvatarHovered(false)}
          style={{
            position: 'relative',
            width: 'clamp(64px, 10vw, 84px)',
            height: 'clamp(64px, 10vw, 84px)',
            borderRadius: '50%',
            cursor: 'pointer',
            transition: 'transform 0.35s cubic-bezier(0.34, 1.56, 0.64, 1)',
            transform: avatarHovered ? 'scale(1.06)' : 'scale(1)',
            zIndex: 2,
          }}
        >
          {/* Outer holographic ring (rotates) */}
          <div
            style={{
              position: 'absolute',
              inset: '-3px',
              borderRadius: '50%',
              padding: '2px',
              background: 'conic-gradient(from 0deg, var(--dc-accent), var(--dc-accent-secondary), var(--dc-accent), transparent, var(--dc-accent))',
              animation: 'avatarOuterRing 6s linear infinite',
              mask: 'radial-gradient(farthest-side, transparent calc(100% - 2px), black calc(100% - 2px))',
              WebkitMask: 'radial-gradient(farthest-side, transparent calc(100% - 2px), black calc(100% - 2px))',
            }}
          />
          {/* Middle glow ring */}
          <div
            style={{
              position: 'absolute',
              inset: '-6px',
              borderRadius: '50%',
              border: '1px solid rgba(0,240,255,0.2)',
              animation: 'avatarMiddleRing 4s ease-in-out infinite',
              opacity: avatarHovered ? 1 : 0.6,
              transition: 'opacity 0.3s',
            }}
          />
          {/* Avatar image container */}
          <div
            style={{
              width: '100%',
              height: '100%',
              borderRadius: '50%',
              background: 'var(--dc-bg-deep)',
              border: '2px solid rgba(0,240,255,0.3)',
              overflow: 'hidden',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              position: 'relative',
              zIndex: 1,
              boxShadow: avatarHovered
                ? '0 0 25px rgba(0,240,255,0.3), 0 0 50px rgba(139,92,246,0.2)'
                : '0 0 15px rgba(0,240,255,0.15)',
              transition: 'box-shadow 0.3s',
            }}
          >
            {user.avatar ? (
              <img
                src={user.avatar}
                alt={user.name}
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
            ) : (
              <span
                style={{
                  fontSize: 'clamp(24px, 4vw, 32px)',
                  fontWeight: 'var(--dc-weight-bold)',
                  color: 'var(--dc-accent)',
                  textShadow: '0 0 15px var(--dc-accent-glow)',
                }}
              >
                {user.name.charAt(0)}
              </span>
            )}
          </div>
          {/* Verified badge */}
          {user.verified && (
            <div
              style={{
                position: 'absolute',
                bottom: '0px',
                right: '0px',
                width: 'clamp(18px, 3vw, 24px)',
                height: 'clamp(18px, 3vw, 24px)',
                borderRadius: '50%',
                background: 'var(--dc-success)',
                border: '2px solid var(--dc-bg-deep)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 0 10px var(--dc-success-glow)',
                zIndex: 3,
              }}
            >
              <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="3.5">
                <polyline points="20 6 9 17 4 12" />
              </svg>
            </div>
          )}
        </div>
      </div>

      {/* ========== CENTER: IDENTITY DETAILS ========== */}
      <div
        style={{
          flex: 1,
          minWidth: '220px',
          position: 'relative',
          zIndex: 2,
          opacity: mounted ? 1 : 0,
          transform: mounted ? 'translateY(0)' : 'translateY(8px)',
          transition: 'opacity 0.5s 0.15s, transform 0.5s 0.15s cubic-bezier(0.16, 1, 0.3, 1)',
        }}
      >
        {/* Name row */}
        <div
          style={{
            display: 'flex',
            alignItems: 'baseline',
            gap: 'var(--dc-space-3)',
            flexWrap: 'wrap',
            marginBottom: '2px',
          }}
        >
          <h1
            style={{
              fontSize: 'clamp(20px, 3vw, 28px)',
              fontWeight: 'var(--dc-weight-bold)',
              margin: 0,
              letterSpacing: '-0.03em',
              lineHeight: 1.1,
              textShadow: '0 0 30px rgba(0,240,255,0.15)',
            }}
          >
            {user.name}
          </h1>
          <span
            style={{
              fontSize: 'var(--dc-text-label)',
              fontWeight: 'var(--dc-weight-semibold)',
              color: 'var(--dc-accent)',
              background: 'var(--dc-accent-soft)',
              padding: '3px 12px',
              borderRadius: '20px',
              border: '1px solid rgba(0,240,255,0.25)',
              letterSpacing: '0.04em',
              whiteSpace: 'nowrap',
            }}
          >
            {user.level}
          </span>
        </div>

        {/* Username & Email */}
        <p
          style={{
            color: 'var(--dc-text-secondary)',
            margin: '4px 0 0',
            fontSize: 'var(--dc-text-body)',
            lineHeight: 1.4,
          }}
        >
          <span style={{ color: 'var(--dc-text-primary)', fontWeight: 'var(--dc-weight-medium)' }}>
            {user.username}
          </span>
          {' · '}
          {user.email}
        </p>

        {/* Role / Account Type */}
        {user.role && (
          <p
            style={{
              color: 'var(--dc-text-disabled)',
              fontSize: 'var(--dc-text-caption)',
              margin: '2px 0 0',
              letterSpacing: '0.03em',
            }}
          >
            {user.role} · {user.accountType}
          </p>
        )}

        {/* Trust Score Ring */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 'var(--dc-space-4)',
            marginTop: 'var(--dc-space-3)',
            flexWrap: 'wrap',
          }}
        >
          {/* Trust Score circular indicator */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <svg width="36" height="36" viewBox="0 0 36 36" style={{ transform: 'rotate(-90deg)' }}>
              {/* Background ring */}
              <circle
                cx="18" cy="18" r="15"
                fill="none"
                stroke="rgba(255,255,255,0.06)"
                strokeWidth="3"
              />
              {/* Progress ring */}
              <circle
                cx="18" cy="18" r="15"
                fill="none"
                stroke="var(--dc-accent)"
                strokeWidth="3"
                strokeLinecap="round"
                strokeDasharray={`${(user.trustScore / 100) * 94.2} 94.2`}
                style={{
                  filter: 'drop-shadow(0 0 5px var(--dc-accent-glow))',
                  transition: 'stroke-dasharray 1.5s cubic-bezier(0.16, 1, 0.3, 1)',
                }}
              />
              {/* Center text */}
              <text
                x="18" y="21"
                textAnchor="middle"
                fill="var(--dc-accent)"
                fontSize="9"
                fontWeight="700"
                style={{ transform: 'rotate(90deg)', transformOrigin: '18px 18px' }}
              >
                {user.trustScore}
              </text>
            </svg>
            <div>
              <div style={{ fontSize: 'var(--dc-text-caption)', color: 'var(--dc-accent)', fontWeight: 'var(--dc-weight-semibold)' }}>
                Trust Score
              </div>
              <div style={{ fontSize: '10px', color: 'var(--dc-text-disabled)' }}>
                Verified Identity
              </div>
            </div>
          </div>

          {/* Security strength mini bar */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--dc-accent-secondary)" strokeWidth="2">
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
            </svg>
            <div>
              <div style={{ fontSize: 'var(--dc-text-caption)', color: 'var(--dc-text-secondary)' }}>
                Security
              </div>
              <div style={{ fontSize: '10px', color: 'var(--dc-accent-secondary)', fontWeight: 'var(--dc-weight-semibold)' }}>
                {health.security}%
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ========== RIGHT: REALTIME STATUS PANEL ========== */}
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: 'var(--dc-space-2)',
          minWidth: '150px',
          padding: 'var(--dc-space-3) var(--dc-space-4)',
          background: 'rgba(0,0,0,0.2)',
          borderRadius: '14px',
          border: '1px solid var(--dc-border-default)',
          position: 'relative',
          zIndex: 2,
          opacity: mounted ? 1 : 0,
          transform: mounted ? 'translateY(0)' : 'translateY(8px)',
          transition: 'opacity 0.5s 0.3s, transform 0.5s 0.3s cubic-bezier(0.16, 1, 0.3, 1)',
        }}
      >
        {/* Panel title */}
        <div
          style={{
            fontSize: 'var(--dc-text-caption)',
            color: 'var(--dc-text-disabled)',
            letterSpacing: '0.08em',
            marginBottom: '2px',
          }}
        >
          SYSTEM STATUS
        </div>

        {[
          {
            label: 'Cloud Sync',
            value: health.sync,
            active: true,
            color: 'var(--dc-success)',
          },
          {
            label: 'AI Core',
            value: health.aiActive ? 'Active' : 'Standby',
            active: health.aiActive,
            color: health.aiActive ? 'var(--dc-accent)' : 'var(--dc-text-disabled)',
          },
          {
            label: 'Protection',
            value: `${health.security}%`,
            active: health.security > 80,
            color: health.security > 80 ? 'var(--dc-success)' : 'var(--dc-warning)',
          },
          {
            label: 'Last Sync',
            value: health.lastSync || '2m ago',
            active: true,
            color: 'var(--dc-text-secondary)',
          },
        ].map((stat, i) => (
          <div
            key={stat.label}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 'var(--dc-space-2)',
              padding: '4px 0',
              borderBottom:
                i < 3 ? '1px solid rgba(255,255,255,0.03)' : 'none',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              {/* Status dot */}
              <span
                style={{
                  width: '5px',
                  height: '5px',
                  borderRadius: '50%',
                  backgroundColor: stat.color,
                  boxShadow: `0 0 5px ${stat.color}`,
                  animation:
                    stat.active && stat.label === 'AI Core'
                      ? 'statusDotPulse 2s ease-in-out infinite'
                      : 'none',
                }}
              />
              <span
                style={{
                  fontSize: 'var(--dc-text-caption)',
                  color: 'var(--dc-text-secondary)',
                }}
              >
                {stat.label}
              </span>
            </div>
            <span
              style={{
                fontSize: 'var(--dc-text-caption)',
                fontWeight: 'var(--dc-weight-medium)',
                color: stat.color,
              }}
            >
              {stat.value}
            </span>
          </div>
        ))}
      </div>

      {/* ========== INJECTED KEYFRAMES ========== */}
      <style>{`
        @keyframes heroGlowBreath {
          0%, 100% { opacity: 0.7; transform: scale(1); }
          50% { opacity: 1; transform: scale(1.05); }
        }
        @keyframes orbGlowPulse {
          0%, 100% { opacity: 0.5; transform: scale(1); }
          50% { opacity: 1; transform: scale(1.1); }
        }
        @keyframes orbRingRotate {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        @keyframes orbSparkPulse {
          0%, 100% { opacity: 0.7; transform: scale(1); }
          50% { opacity: 1; transform: scale(1.2); }
        }
        @keyframes orbScan {
          0%, 100% { top: 15%; opacity: 0.4; }
          50% { top: 75%; opacity: 0.8; }
        }
        @keyframes avatarOuterRing {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        @keyframes avatarMiddleRing {
          0%, 100% { transform: scale(1); opacity: 0.6; }
          50% { transform: scale(1.04); opacity: 1; }
        }
        @keyframes statusDotPulse {
          0%, 100% { opacity: 0.6; }
          50% { opacity: 1; }
        }
        /* Reduced motion */
        @media (prefers-reduced-motion: reduce) {
          .hero-light-track,
          [style*="animation"] {
            animation: none !important;
            transition: none !important;
          }
        }
        /* Mobile responsiveness */
        @media (max-width: 768px) {
          .dc-hero-header-right-panel {
            width: 100%;
          }
        }
      `}</style>
    </div>
  );
}