// DevCloudSecurityCenter.jsx
// STAGE 6 REFINED: Ultra‑Polished AI Security Fortress – Cinematic, Immersive, Production‑Ready

import React, { useState, useEffect, useRef, useCallback } from 'react';

export default function DevCloudSecurityCenter({
  security: initialSecurity,
  onSave,
  onToggle2FA,
  onRevokeDevice,
  onPasswordChange,
}) {
  const [draft, setDraft] = useState({ ...initialSecurity });
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [isSaving, setIsSaving] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [twoFAFlow, setTwoFAFlow] = useState(null); // 'confirm' | 'verify'
  const [scanLinePos, setScanLinePos] = useState(0);

  const isDirty = JSON.stringify(draft) !== JSON.stringify(initialSecurity);

  useEffect(() => {
    const t = setTimeout(() => setMounted(true), 120);
    return () => clearTimeout(t);
  }, []);

  // Smooth scanning line animation for the AI Threat card
  useEffect(() => {
    if (!mounted) return;
    let raf;
    let start = performance.now();
    const animate = (now) => {
      const elapsed = (now - start) / 1000;
      // Oscillate between 5% and 95%
      const pos = 5 + (Math.sin(elapsed * 1.5) * 0.5 + 0.5) * 90;
      setScanLinePos(pos);
      raf = requestAnimationFrame(animate);
    };
    raf = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(raf);
  }, [mounted]);

  // Simple password strength calculator
  const calcStrength = useCallback((pwd) => {
    let score = 0;
    if (pwd.length >= 8) score += 20;
    if (pwd.length >= 12) score += 10;
    if (/[A-Z]/.test(pwd)) score += 20;
    if (/[0-9]/.test(pwd)) score += 20;
    if (/[^A-Za-z0-9]/.test(pwd)) score += 20;
    if (pwd.length >= 16) score += 10;
    return Math.min(score, 100);
  }, []);

  const handlePasswordChange = () => {
    if (passwordData.newPassword !== passwordData.confirmPassword || !passwordData.newPassword) return;
    onPasswordChange?.(passwordData.newPassword);
    setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
  };

  const toggle2FA = () => {
    if (!draft.twoFAEnabled) {
      setTwoFAFlow('confirm');
    } else {
      onToggle2FA?.(false);
      setDraft(prev => ({ ...prev, twoFAEnabled: false }));
    }
  };

  const complete2FA = () => {
    onToggle2FA?.(true);
    setDraft(prev => ({ ...prev, twoFAEnabled: true }));
    setTwoFAFlow(null);
  };

  const handleRevoke = (id) => {
    onRevokeDevice?.(id);
    setDraft(prev => ({
      ...prev,
      devices: prev.devices.filter(d => d.id !== id),
    }));
  };

  // ───── Reusable components ─────
  const SecurityCard = ({ title, icon, children, accent = 'var(--dc-accent)', extraStyle }) => (
    <div
      style={{
        background: 'var(--dc-bg-glass)',
        backdropFilter: 'blur(var(--dc-glass-blur-md)) saturate(var(--dc-glass-saturation))',
        WebkitBackdropFilter: 'blur(var(--dc-glass-blur-md)) saturate(var(--dc-glass-saturation))',
        border: `1px solid var(--dc-border-default)`,
        borderRadius: '22px',
        padding: 'var(--dc-space-4)',
        display: 'flex',
        flexDirection: 'column',
        gap: 'var(--dc-space-3)',
        boxShadow: '0 8px 25px rgba(0,0,0,0.5)',
        transition: 'border-color 0.3s cubic-bezier(0.25, 0.46, 0.45, 0.94), box-shadow 0.3s',
        position: 'relative',
        ...extraStyle,
      }}
      onMouseEnter={e => {
        e.currentTarget.style.borderColor = accent;
        e.currentTarget.style.boxShadow = `0 10px 30px rgba(0,0,0,0.6), 0 0 15px ${accent}40`;
      }}
      onMouseLeave={e => {
        e.currentTarget.style.borderColor = 'var(--dc-border-default)';
        e.currentTarget.style.boxShadow = '0 8px 25px rgba(0,0,0,0.5)';
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--dc-space-2)', marginBottom: '2px' }}>
        {icon && <span style={{ color: accent, fontSize: '1.25em' }}>{icon}</span>}
        <span style={{ fontSize: 'var(--dc-text-card-title)', fontWeight: 'var(--dc-weight-semibold)', letterSpacing: '-0.01em' }}>{title}</span>
      </div>
      {children}
    </div>
  );

  const ProgressRing = ({ value, color, size = 60, label }) => {
    const radius = (size - 5) / 2;
    const circumference = 2 * Math.PI * radius;
    const offset = circumference - (value / 100) * circumference;
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px' }}>
        <div style={{ position: 'relative', width: size, height: size }}>
          <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{ transform: 'rotate(-90deg)' }}>
            <circle cx={size/2} cy={size/2} r={radius} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="5" />
            <circle
              cx={size/2} cy={size/2} r={radius}
              fill="none" stroke={color} strokeWidth="5"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={offset}
              style={{
                transition: 'stroke-dashoffset 1.2s cubic-bezier(0.16, 1, 0.3, 1)',
                filter: `drop-shadow(0 0 10px ${color}90)`,
              }}
            />
          </svg>
          <div style={{
            position: 'absolute', inset: 0,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '14px', fontWeight: 'var(--dc-weight-bold)', color,
            textShadow: `0 0 6px ${color}60`,
          }}>
            {value}%
          </div>
        </div>
        {label && <span style={{ fontSize: 'var(--dc-text-caption)', color: 'var(--dc-text-secondary)' }}>{label}</span>}
      </div>
    );
  };

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: 'var(--dc-section-gap)',
        opacity: mounted ? 1 : 0,
        transform: mounted ? 'translateY(0)' : 'translateY(12px)',
        transition: 'opacity 0.5s cubic-bezier(0.16, 1, 0.3, 1), transform 0.5s cubic-bezier(0.16, 1, 0.3, 1)',
        willChange: 'opacity, transform',
      }}
    >
      <h2
        style={{
          fontSize: 'var(--dc-text-section)',
          fontWeight: 'var(--dc-weight-semibold)',
          margin: 0,
          letterSpacing: '-0.02em',
          display: 'flex',
          alignItems: 'center',
          gap: 'var(--dc-space-2)',
        }}
      >
        <span style={{ color: 'var(--dc-accent)' }}>🛡️</span> Security Center
      </h2>

      {/* ───── AI Threat + Security Health ───── */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: 'var(--dc-space-4)' }}>
        {/* AI Threat Scanner */}
        <SecurityCard
          title="AI Threat Protection"
          icon="🤖"
          accent={draft.threatLevel === 'safe' ? 'var(--dc-success)' : 'var(--dc-error)'}
          extraStyle={{ overflow: 'hidden' }}
        >
          {/* Scanning line overlay */}
          <div
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              height: '2px',
              background: 'linear-gradient(90deg, transparent, var(--dc-accent), transparent)',
              transform: `translateY(${scanLinePos}%)`,
              opacity: 0.5,
              pointerEvents: 'none',
              transition: 'opacity 0.3s',
            }}
          />
          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--dc-space-4)', position: 'relative', zIndex: 1 }}>
            <div
              style={{
                width: '70px',
                height: '70px',
                borderRadius: '50%',
                background: draft.threatLevel === 'safe' ? 'rgba(16,185,129,0.12)' : 'rgba(239,68,68,0.12)',
                border: `2px solid ${draft.threatLevel === 'safe' ? 'var(--dc-success)' : 'var(--dc-error)'}`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: `0 0 25px ${draft.threatLevel === 'safe' ? 'var(--dc-success-glow)' : 'var(--dc-error-glow)'}`,
                animation: 'shieldPulse 2.5s ease-in-out infinite',
              }}
            >
              <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke={draft.threatLevel === 'safe' ? 'var(--dc-success)' : 'var(--dc-error)'} strokeWidth="2">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
              </svg>
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 'var(--dc-text-body)', fontWeight: 'var(--dc-weight-semibold)', marginBottom: '4px' }}>
                {draft.threatLevel === 'safe' ? 'System Secure' : draft.threatLevel === 'warning' ? 'Potential Threats' : 'Active Threats Detected!'}
              </div>
              <div style={{ fontSize: 'var(--dc-text-caption)', color: 'var(--dc-text-secondary)' }}>
                {draft.activeThreats} active threat{draft.activeThreats !== 1 ? 's' : ''} · AI‑powered scanning
              </div>
              <div style={{ marginTop: '10px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <span style={{
                  width: '8px', height: '8px', borderRadius: '50%',
                  backgroundColor: 'var(--dc-success)',
                  boxShadow: '0 0 6px var(--dc-success-glow)',
                  animation: 'statusPulse 1.8s infinite',
                }} />
                <span style={{ fontSize: 'var(--dc-text-caption)', color: 'var(--dc-success)' }}>Real‑time Protection ON</span>
              </div>
            </div>
          </div>
        </SecurityCard>

        {/* Security Health Rings */}
        <SecurityCard title="Security Health" icon="💚" accent="var(--dc-success)">
          <div style={{ display: 'flex', justifyContent: 'space-around', alignItems: 'center', flexWrap: 'wrap', gap: 'var(--dc-space-4)' }}>
            <ProgressRing value={draft.securityScore} color="var(--dc-success)" size={72} label="Overall" />
            <ProgressRing value={draft.passwordStrength} color="var(--dc-accent)" size={72} label="Password" />
            <ProgressRing value={draft.deviceTrust} color="var(--dc-accent-secondary)" size={72} label="Devices" />
          </div>
        </SecurityCard>
      </div>

      {/* ───── Password & Access Fortress ───── */}
      <SecurityCard title="🔑 Password & Access Fortress" accent="var(--dc-accent)">
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: 'var(--dc-space-4)' }}>
          <div>
            <label style={{ fontSize: 'var(--dc-text-label)', color: 'var(--dc-text-secondary)', textTransform: 'uppercase', marginBottom: '4px', display: 'block' }}>Current Password</label>
            <input className="dc-input" type="password" placeholder="••••••••" value={passwordData.currentPassword} onChange={e => setPasswordData(p => ({ ...p, currentPassword: e.target.value }))} />
          </div>
          <div>
            <label style={{ fontSize: 'var(--dc-text-label)', color: 'var(--dc-text-secondary)', textTransform: 'uppercase', marginBottom: '4px', display: 'block' }}>New Password</label>
            <input className="dc-input" type="password" placeholder="Min 8 chars" value={passwordData.newPassword} onChange={e => setPasswordData(p => ({ ...p, newPassword: e.target.value }))} />
          </div>
          <div>
            <label style={{ fontSize: 'var(--dc-text-label)', color: 'var(--dc-text-secondary)', textTransform: 'uppercase', marginBottom: '4px', display: 'block' }}>Confirm Password</label>
            <input className="dc-input" type="password" placeholder="Re‑type password" value={passwordData.confirmPassword} onChange={e => setPasswordData(p => ({ ...p, confirmPassword: e.target.value }))} />
          </div>
        </div>
        {passwordData.newPassword && (
          <div style={{ marginTop: 'var(--dc-space-3)' }}>
            <div style={{ fontSize: 'var(--dc-text-caption)', color: 'var(--dc-text-secondary)', marginBottom: '4px', display: 'flex', justifyContent: 'space-between' }}>
              <span>Password Strength</span>
              <span style={{ color: calcStrength(passwordData.newPassword) > 75 ? 'var(--dc-success)' : calcStrength(passwordData.newPassword) > 50 ? 'var(--dc-warning)' : 'var(--dc-error)' }}>
                {calcStrength(passwordData.newPassword) > 75 ? 'Strong' : calcStrength(passwordData.newPassword) > 50 ? 'Moderate' : 'Weak'}
              </span>
            </div>
            <div style={{ height: '6px', borderRadius: '3px', background: 'rgba(255,255,255,0.06)', overflow: 'hidden' }}>
              <div style={{
                width: `${calcStrength(passwordData.newPassword)}%`,
                height: '100%',
                borderRadius: '3px',
                background: calcStrength(passwordData.newPassword) > 75 ? 'var(--dc-success)' : calcStrength(passwordData.newPassword) > 50 ? 'var(--dc-warning)' : 'var(--dc-error)',
                boxShadow: `0 0 8px ${calcStrength(passwordData.newPassword) > 75 ? 'var(--dc-success-glow)' : calcStrength(passwordData.newPassword) > 50 ? 'var(--dc-warning-glow)' : 'var(--dc-error-glow)'}`,
                transition: 'width 0.4s cubic-bezier(0.16, 1, 0.3, 1)',
              }} />
            </div>
          </div>
        )}
        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 'var(--dc-space-4)' }}>
          <button
            className="dc-btn primary"
            onClick={handlePasswordChange}
            disabled={!passwordData.newPassword || passwordData.newPassword !== passwordData.confirmPassword}
          >
            Update Password
          </button>
        </div>
      </SecurityCard>

      {/* ───── Two‑Factor Authentication ───── */}
      <SecurityCard title="🔐 Two‑Factor Authentication" accent="var(--dc-accent-secondary)">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 'var(--dc-space-3)' }}>
          <div>
            <div style={{ fontSize: 'var(--dc-text-body)' }}>
              Status:{' '}
              <span style={{ color: draft.twoFAEnabled ? 'var(--dc-success)' : 'var(--dc-text-disabled)', fontWeight: 'var(--dc-weight-semibold)' }}>
                {draft.twoFAEnabled ? 'Enabled' : 'Disabled'}
              </span>
            </div>
            {draft.twoFAEnabled && draft.twoFABackupCodes?.length > 0 && (
              <div style={{ fontSize: 'var(--dc-text-caption)', color: 'var(--dc-text-secondary)', marginTop: '4px' }}>
                Backup codes available
              </div>
            )}
          </div>
          <div className={`dc-toggle ${draft.twoFAEnabled ? 'on' : ''}`} onClick={toggle2FA}>
            <div className="dc-toggle-knob" />
          </div>
        </div>

        {/* 2FA setup flow (polished) */}
        {twoFAFlow === 'confirm' && (
          <div style={{
            marginTop: 'var(--dc-space-4)',
            padding: 'var(--dc-space-4)',
            background: 'rgba(0,0,0,0.25)',
            borderRadius: '16px',
            border: '1px solid var(--dc-border-default)',
            textAlign: 'center',
            backdropFilter: 'blur(8px)',
          }}>
            <div style={{ fontSize: 'var(--dc-text-body)', marginBottom: 'var(--dc-space-3)' }}>
              Scan this QR code with your authenticator app
            </div>
            <div style={{
              width: '140px', height: '140px', background: '#fff', margin: '0 auto',
              borderRadius: '12px', boxShadow: '0 0 20px rgba(0,240,255,0.15)',
            }} />
            <button className="dc-btn" style={{ marginTop: 'var(--dc-space-4)' }} onClick={() => setTwoFAFlow('verify')}>
              Next
            </button>
          </div>
        )}

        {twoFAFlow === 'verify' && (
          <div style={{
            marginTop: 'var(--dc-space-4)',
            padding: 'var(--dc-space-4)',
            background: 'rgba(0,0,0,0.25)',
            borderRadius: '16px',
            border: '1px solid var(--dc-border-default)',
            backdropFilter: 'blur(8px)',
          }}>
            <div style={{ fontSize: 'var(--dc-text-body)', marginBottom: 'var(--dc-space-3)' }}>
              Enter the 6‑digit verification code
            </div>
            <input className="dc-input" type="text" maxLength={6} placeholder="000000" style={{ width: '130px', textAlign: 'center', letterSpacing: '4px', margin: '0 auto', display: 'block' }} />
            <div style={{ display: 'flex', justifyContent: 'center', gap: 'var(--dc-space-3)', marginTop: 'var(--dc-space-4)' }}>
              <button className="dc-btn" onClick={() => setTwoFAFlow(null)}>Cancel</button>
              <button className="dc-btn primary" onClick={complete2FA}>Verify & Enable</button>
            </div>
          </div>
        )}
      </SecurityCard>

      {/* ───── Device Protection Matrix ───── */}
      <SecurityCard title="📱 Device Protection Matrix" accent="var(--dc-accent)">
        {draft.devices?.length === 0 ? (
          <div style={{ textAlign: 'center', padding: 'var(--dc-space-5)', color: 'var(--dc-text-secondary)' }}>
            <svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><rect x="4" y="2" width="16" height="20" rx="2"/><line x1="12" y1="18" x2="12" y2="18"/></svg>
            <p style={{ marginTop: 'var(--dc-space-2)' }}>No connected devices</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--dc-space-3)' }}>
            {draft.devices.map(device => (
              <div key={device.id} style={{
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                padding: 'var(--dc-space-3) var(--dc-space-4)',
                background: 'rgba(0,0,0,0.2)',
                borderRadius: '14px',
                border: `1px solid ${device.trusted ? 'var(--dc-success)30' : 'var(--dc-warning)30'}`,
                transition: 'border-color 0.2s, box-shadow 0.2s',
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--dc-space-3)' }}>
                  <span style={{
                    width: '10px', height: '10px', borderRadius: '50%',
                    backgroundColor: device.trusted ? 'var(--dc-success)' : 'var(--dc-warning)',
                    boxShadow: `0 0 8px ${device.trusted ? 'var(--dc-success-glow)' : 'var(--dc-warning-glow)'}`,
                  }} />
                  <div>
                    <div style={{ fontSize: 'var(--dc-text-body)', fontWeight: 'var(--dc-weight-medium)' }}>{device.name}</div>
                    <div style={{ fontSize: 'var(--dc-text-caption)', color: 'var(--dc-text-secondary)' }}>{device.location} · {device.lastActive}</div>
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--dc-space-3)' }}>
                  <span style={{
                    fontSize: 'var(--dc-text-caption)',
                    fontWeight: 'var(--dc-weight-semibold)',
                    color: device.trusted ? 'var(--dc-success)' : 'var(--dc-warning)',
                  }}>
                    {device.trusted ? 'Trusted' : 'Suspicious'}
                  </span>
                  <button onClick={() => handleRevoke(device.id)} className="dc-btn" style={{ padding: '6px 14px', fontSize: 'var(--dc-text-caption)' }}>
                    Revoke
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </SecurityCard>

      {/* ───── Secure Activity Timeline ───── */}
      <SecurityCard title="📅 Secure Activity Timeline" accent="var(--dc-accent-secondary)">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--dc-space-3)', maxHeight: '280px', overflowY: 'auto', paddingRight: '4px' }}>
          {(draft.recentActivity || []).slice(0, 15).map((activity, idx) => (
            <div key={activity.id || idx} style={{
              display: 'flex', gap: 'var(--dc-space-3)',
              paddingBottom: 'var(--dc-space-2)',
              borderBottom: '1px solid rgba(255,255,255,0.03)',
              alignItems: 'flex-start',
            }}>
              <div style={{
                width: '8px', height: '8px', borderRadius: '50%', marginTop: '6px', flexShrink: 0,
                backgroundColor: activity.status === 'success' ? 'var(--dc-success)' : activity.status === 'warning' ? 'var(--dc-warning)' : 'var(--dc-error)',
                boxShadow: `0 0 6px ${activity.status === 'success' ? 'var(--dc-success-glow)' : activity.status === 'warning' ? 'var(--dc-warning-glow)' : 'var(--dc-error-glow)'}`,
                animation: activity.status === 'warning' ? 'glowPulse 2s infinite' : 'none',
              }} />
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 'var(--dc-text-body)', lineHeight: 1.3 }}>{activity.action}</div>
                <div style={{ fontSize: 'var(--dc-text-caption)', color: 'var(--dc-text-secondary)', display: 'flex', gap: 'var(--dc-space-2)' }}>
                  <span>{activity.device}</span>
                  <span>•</span>
                  <span>{new Date(activity.timestamp).toLocaleString()}</span>
                </div>
              </div>
            </div>
          ))}
          {(!draft.recentActivity || draft.recentActivity.length === 0) && (
            <div style={{ textAlign: 'center', padding: 'var(--dc-space-4)', color: 'var(--dc-text-secondary)' }}>
              No recent security activity
            </div>
          )}
        </div>
      </SecurityCard>

      {/* Keyframe animations */}
      <style>{`
        @keyframes shieldPulse {
          0%, 100% { transform: scale(1); box-shadow: 0 0 25px var(--dc-success-glow); }
          50% { transform: scale(1.04); box-shadow: 0 0 35px var(--dc-success-glow); }
        }
        @keyframes statusPulse {
          0%, 100% { opacity: 0.7; }
          50% { opacity: 1; }
        }
        @keyframes glowPulse {
          0%, 100% { box-shadow: 0 0 6px var(--dc-warning-glow); }
          50% { box-shadow: 0 0 14px var(--dc-warning-glow); }
        }
        @media (prefers-reduced-motion: reduce) {
          *, *::before, *::after { animation: none !important; }
        }
      `}</style>
    </div>
  );
}