// DevCloudQuickHealth.jsx
// STAGE 4 REFINED: Ultra‑Polished Quick Actions + Health Overview Command Center
// Full quality pass on visual depth, motion, glow, responsiveness, and product feel.

import React, { useState, useEffect, useRef, useCallback } from 'react';

export default function DevCloudQuickHealth({ onActionClick, health }) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setMounted(true), 200);
    return () => clearTimeout(timer);
  }, []);

  const quickActions = [
    { key: 'identity', label: 'Edit Identity', icon: 'user', glow: 'var(--dc-accent)' },
    { key: 'security', label: 'Secure Account', icon: 'lock', glow: 'var(--dc-accent-secondary)' },
    { key: 'devices', label: 'Manage Devices', icon: 'device', glow: 'var(--dc-success)' },
    { key: 'privacy', label: 'Privacy Lock', icon: 'shield', glow: 'var(--dc-warning)' },
    { key: 'backup', label: 'Backup Data', icon: 'cloud', glow: 'var(--dc-accent)' },
    { key: 'appearance', label: 'Appearance', icon: 'palette', glow: 'var(--dc-accent-secondary)' },
    { key: 'notifications', label: 'Notifications', icon: 'bell', glow: 'var(--dc-success)' },
    { key: 'ai', label: 'AI Security Scan', icon: 'sparkle', glow: 'var(--dc-accent)' },
  ];

  const healthMetrics = [
    { key: 'securityScore', label: 'Security', value: health.securityScore, color: 'var(--dc-accent)', detail: 'Real‑time shield' },
    { key: 'cloudSync', label: 'Cloud Sync', value: health.cloudSync, color: 'var(--dc-success)', detail: 'Encrypted tunnel' },
    { key: 'deviceTrust', label: 'Device Trust', value: health.deviceTrust, color: 'var(--dc-accent-secondary)', detail: 'Multi‑factor' },
    { key: 'privacyLevel', label: 'Privacy', value: health.privacyLevel, color: 'var(--dc-warning)', detail: 'Stealth ready' },
    { key: 'backupIntegrity', label: 'Backup Integrity', value: health.backupIntegrity, color: 'var(--dc-success)', detail: 'Auto‑verified' },
  ];

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: 'var(--dc-section-gap)',
        opacity: mounted ? 1 : 0,
        transform: mounted ? 'translateY(0)' : 'translateY(10px)',
        transition: 'opacity 0.5s cubic-bezier(0.16, 1, 0.3, 1), transform 0.5s cubic-bezier(0.16, 1, 0.3, 1)',
        willChange: 'opacity, transform',
      }}
    >
      {/* ───── Quick Command Center ───── */}
      <section>
        <div
          style={{
            fontSize: 'var(--dc-text-section)',
            fontWeight: 'var(--dc-weight-semibold)',
            marginBottom: 'var(--dc-space-4)',
            letterSpacing: '-0.01em',
            display: 'flex',
            alignItems: 'center',
            gap: 'var(--dc-space-2)',
          }}
        >
          <span style={{ color: 'var(--dc-accent)', fontSize: '1.1em' }}>⚡</span>
          Quick Command Center
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(170px, 1fr))',
            gap: 'var(--dc-space-3)',
          }}
        >
          {quickActions.map((action) => (
            <QuickCard key={action.key} icon={action.icon} label={action.label} glowColor={action.glow} onClick={() => onActionClick?.(action.key)} />
          ))}
        </div>
      </section>

      {/* ───── System Health Intelligence ───── */}
      <section>
        <div
          style={{
            fontSize: 'var(--dc-text-section)',
            fontWeight: 'var(--dc-weight-semibold)',
            marginBottom: 'var(--dc-space-4)',
            letterSpacing: '-0.01em',
            display: 'flex',
            alignItems: 'center',
            gap: 'var(--dc-space-2)',
          }}
        >
          <span style={{ color: 'var(--dc-success)', fontSize: '1.1em' }}>💚</span>
          System Health Intelligence
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: 'var(--dc-space-4)',
          }}
        >
          {healthMetrics.map((metric) => (
            <HealthCard key={metric.key} metric={metric} />
          ))}

          {/* Status badges spanning full width */}
          <div
            style={{
              gridColumn: '1 / -1',
              display: 'flex',
              gap: 'var(--dc-space-4)',
              flexWrap: 'wrap',
            }}
          >
            <LiveBadge label="AI Core" active={health.aiActivity} color="var(--dc-accent)" />
            <LiveBadge label="Real‑time Protection" active={health.protectionActive} color="var(--dc-success)" />
          </div>
        </div>
      </section>

      {/* Scoped keyframes */}
      <style>{`
        @keyframes subtleFloat {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-3px); }
        }
        @keyframes glowPulse {
          0%, 100% { box-shadow: 0 0 8px var(--glow-color, currentColor); }
          50% { box-shadow: 0 0 18px var(--glow-color, currentColor); }
        }
        @keyframes ringFill {
          from { stroke-dashoffset: 94.2; }
          to { stroke-dashoffset: var(--target-offset); }
        }
        @media (prefers-reduced-motion: reduce) {
          *, *::before, *::after {
            animation: none !important;
            transition: none !important;
          }
        }
      `}</style>
    </div>
  );
}

// ───────────────── Quick Action Card ─────────────────
function QuickCard({ icon, label, glowColor, onClick }) {
  const cardRef = useRef(null);
  const [hovered, setHovered] = useState(false);

  const handleMouseMove = useCallback(
    (e) => {
      if (!cardRef.current) return;
      const rect = cardRef.current.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      cardRef.current.style.transform = `perspective(700px) rotateY(${x * 8}deg) rotateX(${y * -6}deg) translateZ(12px)`;
    },
    []
  );

  const handleMouseLeave = useCallback(() => {
    if (cardRef.current) {
      cardRef.current.style.transform = 'perspective(700px) rotateY(0deg) rotateX(0deg) translateZ(0)';
    }
    setHovered(false);
  }, []);

  return (
    <div
      ref={cardRef}
      onClick={onClick}
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={handleMouseLeave}
      style={{
        background: 'var(--dc-bg-glass)',
        backdropFilter: 'blur(var(--dc-glass-blur-md)) saturate(var(--dc-glass-saturation))',
        WebkitBackdropFilter: 'blur(var(--dc-glass-blur-md)) saturate(var(--dc-glass-saturation))',
        border: `1px solid ${hovered ? glowColor : 'var(--dc-border-default)'}`,
        borderRadius: '18px',
        padding: 'var(--dc-space-4)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 'var(--dc-space-3)',
        cursor: 'pointer',
        transition: 'border-color 0.3s, box-shadow 0.3s, transform 0.12s ease-out',
        boxShadow: hovered
          ? `0 12px 32px rgba(0,0,0,0.55), 0 0 24px ${glowColor}30, 0 0 0 1px ${glowColor}20 inset`
          : '0 4px 14px rgba(0,0,0,0.45)',
        minHeight: '140px',
        willChange: 'transform, box-shadow',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* Ambient light reflection */}
      {hovered && (
        <div
          style={{
            position: 'absolute',
            top: '-30%',
            left: '-30%',
            width: '160%',
            height: '160%',
            background: `radial-gradient(circle at 50% 50%, ${glowColor}15 0%, transparent 70%)`,
            pointerEvents: 'none',
          }}
        />
      )}

      <div
        style={{
          width: '48px',
          height: '48px',
          borderRadius: '14px',
          background: `${glowColor}15`,
          border: `1px solid ${glowColor}40`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          transition: 'background 0.2s, box-shadow 0.2s, transform 0.2s',
          boxShadow: hovered ? `0 0 16px ${glowColor}50` : 'none',
          transform: hovered ? 'scale(1.05)' : 'scale(1)',
        }}
      >
        <QuickIcon name={icon} color={hovered ? glowColor : 'var(--dc-text-secondary)'} />
      </div>

      <span
        style={{
          fontSize: 'var(--dc-text-body)',
          fontWeight: 'var(--dc-weight-medium)',
          color: hovered ? 'var(--dc-text-primary)' : 'var(--dc-text-secondary)',
          textAlign: 'center',
          transition: 'color 0.2s',
        }}
      >
        {label}
      </span>
    </div>
  );
}

// ───────────────── Quick Icon ─────────────────
function QuickIcon({ name, color, size = 20 }) {
  const icons = {
    user: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>,
    lock: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>,
    device: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8"><rect x="4" y="2" width="16" height="20" rx="2"/><line x1="12" y1="18" x2="12" y2="18"/></svg>,
    shield: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>,
    cloud: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8"><path d="M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z"/></svg>,
    palette: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8"><path d="M12 2a10 10 0 1 0 10 10 4 4 0 0 1-5-5 4 4 0 0 1-5-5"/></svg>,
    bell: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>,
    sparkle: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8"><path d="M12 2l2 7 7 2-7 2-2 7-2-7-7-2 7-2 2-7z"/></svg>,
  };
  return icons[name] || null;
}

// ───────────────── Health Metric Card ─────────────────
function HealthCard({ metric }) {
  const radius = 30;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (metric.value / 100) * circumference;

  return (
    <div
      style={{
        background: 'var(--dc-bg-glass)',
        backdropFilter: 'blur(var(--dc-glass-blur-md))',
        WebkitBackdropFilter: 'blur(var(--dc-glass-blur-md))',
        border: '1px solid var(--dc-border-default)',
        borderRadius: '18px',
        padding: 'var(--dc-space-4)',
        display: 'flex',
        alignItems: 'center',
        gap: 'var(--dc-space-4)',
        boxShadow: '0 4px 16px rgba(0,0,0,0.4)',
        transition: 'border-color 0.3s, box-shadow 0.3s',
      }}
    >
      {/* Circular progress */}
      <div style={{ position: 'relative', width: '72px', height: '72px', flexShrink: 0 }}>
        <svg width="72" height="72" viewBox="0 0 72 72" style={{ transform: 'rotate(-90deg)' }}>
          <circle cx="36" cy="36" r={radius} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="4" />
          <circle
            cx="36" cy="36" r={radius}
            fill="none"
            stroke={metric.color}
            strokeWidth="4"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            style={{
              transition: 'stroke-dashoffset 1.2s cubic-bezier(0.16, 1, 0.3, 1)',
              filter: `drop-shadow(0 0 8px ${metric.color}70)`,
            }}
          />
        </svg>
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '15px',
            fontWeight: 'var(--dc-weight-bold)',
            color: metric.color,
            textShadow: `0 0 10px ${metric.color}60`,
          }}
        >
          {metric.value}%
        </div>
      </div>

      <div style={{ flex: 1 }}>
        <div style={{ fontSize: 'var(--dc-text-body)', fontWeight: 'var(--dc-weight-semibold)', color: 'var(--dc-text-primary)' }}>
          {metric.label}
        </div>
        <div style={{ fontSize: 'var(--dc-text-caption)', color: 'var(--dc-text-secondary)', marginTop: '2px' }}>
          {metric.detail}
        </div>
        <div
          style={{
            marginTop: '8px',
            height: '3px',
            borderRadius: '2px',
            background: 'rgba(255,255,255,0.06)',
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              width: `${metric.value}%`,
              height: '100%',
              borderRadius: '2px',
              background: metric.color,
              boxShadow: `0 0 6px ${metric.color}80`,
              transition: 'width 1s cubic-bezier(0.16, 1, 0.3, 1)',
            }}
          />
        </div>
      </div>
    </div>
  );
}

// ───────────────── Live Status Badge ─────────────────
function LiveBadge({ label, active, color }) {
  return (
    <div
      style={{
        background: 'var(--dc-bg-glass)',
        backdropFilter: 'blur(var(--dc-glass-blur-sm))',
        WebkitBackdropFilter: 'blur(var(--dc-glass-blur-sm))',
        border: `1px solid ${active ? color : 'var(--dc-border-default)'}`,
        borderRadius: '14px',
        padding: 'var(--dc-space-3) var(--dc-space-4)',
        display: 'flex',
        alignItems: 'center',
        gap: 'var(--dc-space-2)',
        flex: 1,
        minWidth: '180px',
        transition: 'border-color 0.3s, box-shadow 0.3s',
        boxShadow: active ? `0 0 14px ${color}30` : 'none',
      }}
    >
      <span
        style={{
          width: 8,
          height: 8,
          borderRadius: '50%',
          backgroundColor: active ? color : 'var(--dc-text-disabled)',
          boxShadow: active ? `0 0 10px ${color}` : 'none',
          animation: active ? 'glowPulse 2s ease-in-out infinite' : 'none',
        }}
      />
      <span style={{ fontSize: 'var(--dc-text-body)', color: 'var(--dc-text-secondary)' }}>{label}:</span>
      <span
        style={{
          fontSize: 'var(--dc-text-body)',
          fontWeight: 'var(--dc-weight-semibold)',
          color: active ? color : 'var(--dc-text-disabled)',
          marginLeft: 'auto',
        }}
      >
        {active ? 'Active' : 'Standby'}
      </span>
    </div>
  );
}