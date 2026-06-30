// DevCloudPrivacyMatrix.jsx
// STAGE 7 REFINED: Ultra‑Polished Quantum‑Grade AI Privacy Control Network
// Full quality pass: visual depth, motion, glow, layout, performance, real‑product feel.

import React, { useState, useEffect, useRef, useCallback, memo } from 'react';

/**
 * Props:
 *   privacy: {
 *     privacyScore: number (0-100),
 *     aiShieldActive: boolean,
 *     trackingProtected: boolean,
 *     dataVisibility: {
 *       profile: 'public' | 'private' | 'connections',
 *       activity: 'public' | 'private',
 *       cloud: 'public' | 'private',
 *       searchIndexing: boolean,
 *     },
 *     permissions: {
 *       appAccess: boolean,
 *       deviceAccess: boolean,
 *       cloudAccess: boolean,
 *       aiPersonalization: boolean,
 *     },
 *     cloudEncryption: boolean,
 *     realtimeProtection: boolean,
 *     recentAlerts: Array<{ id, message, type: 'warning'|'info'|'blocked', timestamp }>,
 *   }
 *   onSave: (updatedPrivacy) => void
 */
export default function DevCloudPrivacyMatrix({ privacy: initialPrivacy, onSave }) {
  // ----- Local state -----
  const [draft, setDraft] = useState(() => ({ ...initialPrivacy }));
  const [saving, setSaving] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [scanLinePos, setScanLinePos] = useState(0);

  const isDirty = JSON.stringify(draft) !== JSON.stringify(initialPrivacy);

  useEffect(() => {
    const t = setTimeout(() => setMounted(true), 80);
    return () => clearTimeout(t);
  }, []);

  // Subtle animated scanning line (only when shield active)
  useEffect(() => {
    if (!mounted || !draft.aiShieldActive) return;
    let raf;
    let start = performance.now();
    const animate = (now) => {
      const elapsed = (now - start) / 1000;
      const pos = 8 + (Math.sin(elapsed * 1.2) * 0.5 + 0.5) * 84;
      setScanLinePos(pos);
      raf = requestAnimationFrame(animate);
    };
    raf = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(raf);
  }, [mounted, draft.aiShieldActive]);

  const updateField = useCallback((path, value) => {
    setDraft(prev => {
      const keys = path.split('.');
      const newDraft = { ...prev };
      let obj = newDraft;
      for (let i = 0; i < keys.length - 1; i++) {
        obj[keys[i]] = { ...obj[keys[i]] };
        obj = obj[keys[i]];
      }
      obj[keys[keys.length - 1]] = value;
      return newDraft;
    });
  }, []);

  const handleSave = useCallback(() => {
    setSaving(true);
    setTimeout(() => {
      onSave?.(draft);
      setSaving(false);
    }, 500);
  }, [draft, onSave]);

  const handleCancel = useCallback(() => {
    setDraft({ ...initialPrivacy });
  }, [initialPrivacy]);

  // ───── Reusable sub‑components ─────
  const PrivacyCard = memo(({ title, icon, children, accent = 'var(--dc-accent)', extraStyle }) => (
    <div
      style={{
        background: 'var(--dc-bg-glass)',
        backdropFilter: 'blur(var(--dc-glass-blur-md)) saturate(var(--dc-glass-saturation))',
        WebkitBackdropFilter: 'blur(var(--dc-glass-blur-md)) saturate(var(--dc-glass-saturation))',
        border: '1px solid var(--dc-border-default)',
        borderRadius: '22px',
        padding: 'var(--dc-space-4)',
        display: 'flex',
        flexDirection: 'column',
        gap: 'var(--dc-space-3)',
        boxShadow: '0 8px 25px rgba(0,0,0,0.5)',
        transition: 'border-color 0.25s, box-shadow 0.25s',
        ...extraStyle,
      }}
      onMouseEnter={e => {
        e.currentTarget.style.borderColor = accent;
        e.currentTarget.style.boxShadow = `0 12px 30px rgba(0,0,0,0.6), 0 0 18px ${accent}35`;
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
  ));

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
                filter: `drop-shadow(0 0 8px ${color}70)`,
              }}
            />
          </svg>
          <div style={{
            position: 'absolute', inset: 0,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '14px', fontWeight: 'var(--dc-weight-bold)', color,
          }}>
            {value}%
          </div>
        </div>
        {label && <span style={{ fontSize: 'var(--dc-text-caption)', color: 'var(--dc-text-secondary)' }}>{label}</span>}
      </div>
    );
  };

  // ───── Main render ─────
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: 'var(--dc-section-gap)',
        opacity: mounted ? 1 : 0,
        transform: mounted ? 'translateY(0)' : 'translateY(12px)',
        transition: 'opacity 0.45s cubic-bezier(0.16, 1, 0.3, 1), transform 0.45s cubic-bezier(0.16, 1, 0.3, 1)',
        willChange: 'opacity, transform',
      }}
    >
      <h2 style={{ fontSize: 'var(--dc-text-section)', fontWeight: 'var(--dc-weight-semibold)', margin: 0, letterSpacing: '-0.02em', display: 'flex', alignItems: 'center', gap: 'var(--dc-space-2)' }}>
        <span style={{ color: 'var(--dc-accent)' }}>🔒</span> Privacy Matrix
      </h2>

      {/* ----- AI Shield + Intelligence ----- */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 'var(--dc-space-4)' }}>
        {/* AI Privacy Shield */}
        <PrivacyCard
          title="AI Privacy Shield"
          icon="🛡️"
          accent={draft.aiShieldActive ? 'var(--dc-success)' : 'var(--dc-warning)'}
          extraStyle={{ overflow: 'hidden' }}
        >
          {draft.aiShieldActive && (
            <div
              style={{
                position: 'absolute',
                top: 0, left: 0, right: 0, height: '2px',
                background: 'linear-gradient(90deg, transparent, var(--dc-accent), transparent)',
                transform: `translateY(${scanLinePos}%)`,
                opacity: 0.5,
                pointerEvents: 'none',
              }}
            />
          )}
          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--dc-space-4)', position: 'relative', zIndex: 1 }}>
            <div style={{
              width: '68px', height: '68px', borderRadius: '50%',
              background: draft.aiShieldActive ? 'rgba(16,185,129,0.1)' : 'rgba(245,158,11,0.1)',
              border: `2px solid ${draft.aiShieldActive ? 'var(--dc-success)' : 'var(--dc-warning)'}`,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              boxShadow: `0 0 20px ${draft.aiShieldActive ? 'var(--dc-success-glow)' : 'var(--dc-warning-glow)'}`,
              animation: draft.aiShieldActive ? 'shieldPulse 2.8s ease-in-out infinite' : 'none',
            }}>
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke={draft.aiShieldActive ? 'var(--dc-success)' : 'var(--dc-warning)'} strokeWidth="2">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
              </svg>
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 'var(--dc-text-body)', fontWeight: 'var(--dc-weight-semibold)' }}>
                {draft.aiShieldActive ? 'Shield Active' : 'Shield Off'}
              </div>
              <div style={{ fontSize: 'var(--dc-text-caption)', color: 'var(--dc-text-secondary)', margin: '4px 0 10px' }}>
                {draft.aiShieldActive ? 'AI is continuously scanning for privacy threats.' : 'Enable to activate real‑time privacy protection.'}
              </div>
              <div className={`dc-toggle ${draft.aiShieldActive ? 'on' : ''}`} onClick={() => updateField('aiShieldActive', !draft.aiShieldActive)}>
                <div className="dc-toggle-knob" />
              </div>
            </div>
          </div>
        </PrivacyCard>

        {/* Privacy Score + Quick indicators */}
        <PrivacyCard title="Privacy Intelligence" icon="📊" accent="var(--dc-accent)">
          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--dc-space-5)', flexWrap: 'wrap' }}>
            <ProgressRing value={draft.privacyScore} color="var(--dc-accent)" size={72} label="Overall Score" />
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: 'var(--dc-text-caption)' }}>
              <StatusLine active={draft.trackingProtected} label="Tracking Protection" />
              <StatusLine active={draft.cloudEncryption} label="Cloud Encryption" />
              <StatusLine active={draft.realtimeProtection} label="Realtime Monitor" />
            </div>
          </div>
        </PrivacyCard>
      </div>

      {/* ----- Data Visibility Control Center ----- */}
      <PrivacyCard title="👁️ Data Visibility" accent="var(--dc-accent-secondary)">
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 'var(--dc-space-4)' }}>
          {Object.entries(draft.dataVisibility).map(([key, value]) => (
            <div key={key} style={{
              padding: 'var(--dc-space-3)',
              background: 'rgba(0,0,0,0.2)',
              borderRadius: '14px',
              border: '1px solid var(--dc-border-default)',
            }}>
              <div style={{ fontSize: 'var(--dc-text-body)', fontWeight: 'var(--dc-weight-medium)', textTransform: 'capitalize', marginBottom: '8px' }}>
                {key.replace(/([A-Z])/g, ' $1')}
              </div>
              {typeof value === 'boolean' ? (
                <div className={`dc-toggle ${value ? 'on' : ''}`} onClick={() => updateField(`dataVisibility.${key}`, !value)}>
                  <div className="dc-toggle-knob" />
                </div>
              ) : (
                <select
                  className="dc-input"
                  value={value}
                  onChange={e => updateField(`dataVisibility.${key}`, e.target.value)}
                  style={{ marginTop: '4px' }}
                >
                  <option value="public">Public</option>
                  <option value="private">Private</option>
                  {key === 'profile' && <option value="connections">Connections Only</option>}
                </select>
              )}
            </div>
          ))}
        </div>
      </PrivacyCard>

      {/* ----- Intelligent Permission Matrix ----- */}
      <PrivacyCard title="🔐 Permissions" accent="var(--dc-accent)">
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 'var(--dc-space-3)' }}>
          {Object.entries(draft.permissions).map(([key, value]) => (
            <div key={key} style={{
              display: 'flex', justifyContent: 'space-between', alignItems: 'center',
              padding: 'var(--dc-space-3)',
              background: 'rgba(0,0,0,0.15)',
              borderRadius: '12px',
              border: '1px solid var(--dc-border-default)',
            }}>
              <span style={{ fontSize: 'var(--dc-text-body)', textTransform: 'capitalize' }}>
                {key.replace(/([A-Z])/g, ' $1')}
              </span>
              <div className={`dc-toggle ${value ? 'on' : ''}`} onClick={() => updateField(`permissions.${key}`, !value)}>
                <div className="dc-toggle-knob" />
              </div>
            </div>
          ))}
        </div>
      </PrivacyCard>

      {/* ----- Advanced Access Control (simplified but polished) ----- */}
      <PrivacyCard title="🔑 Access Control" accent="var(--dc-warning)">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--dc-space-3)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <div style={{ fontSize: 'var(--dc-text-body)', fontWeight: 'var(--dc-weight-medium)' }}>Temporary Access Links</div>
              <div style={{ fontSize: 'var(--dc-text-caption)', color: 'var(--dc-text-secondary)' }}>Secure, time‑limited links for external collaborators</div>
            </div>
            <button className="dc-btn" style={{ padding: '6px 14px' }}>Manage</button>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <div style={{ fontSize: 'var(--dc-text-body)', fontWeight: 'var(--dc-weight-medium)' }}>Trusted Devices Only</div>
              <div style={{ fontSize: 'var(--dc-text-caption)', color: 'var(--dc-text-secondary)' }}>Only recognized devices can access sensitive data</div>
            </div>
            <div className="dc-toggle on">
              <div className="dc-toggle-knob" />
            </div>
          </div>
        </div>
      </PrivacyCard>

      {/* ----- Recent Privacy Alerts ----- */}
      <PrivacyCard title="🚨 Recent Alerts" accent="var(--dc-error)">
        <div style={{ maxHeight: '200px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 'var(--dc-space-2)' }}>
          {(draft.recentAlerts || []).slice(0, 8).map((alert, idx) => (
            <div key={alert.id || idx} style={{
              display: 'flex', alignItems: 'center', gap: 'var(--dc-space-2)',
              padding: 'var(--dc-space-2) 0',
              borderBottom: '1px solid rgba(255,255,255,0.03)',
            }}>
              <span style={{
                width: '8px', height: '8px', borderRadius: '50%',
                backgroundColor: alert.type === 'blocked' ? 'var(--dc-error)' : alert.type === 'warning' ? 'var(--dc-warning)' : 'var(--dc-accent)',
                boxShadow: `0 0 6px ${alert.type === 'blocked' ? 'var(--dc-error-glow)' : alert.type === 'warning' ? 'var(--dc-warning-glow)' : 'var(--dc-accent-glow)'}`,
              }} />
              <div style={{ flex: 1, fontSize: 'var(--dc-text-body)' }}>{alert.message}</div>
              <div style={{ fontSize: 'var(--dc-text-caption)', color: 'var(--dc-text-secondary)' }}>
                {new Date(alert.timestamp).toLocaleTimeString()}
              </div>
            </div>
          ))}
          {(!draft.recentAlerts || draft.recentAlerts.length === 0) && (
            <div style={{ textAlign: 'center', padding: 'var(--dc-space-3)', color: 'var(--dc-text-secondary)' }}>
              No recent privacy alerts
            </div>
          )}
        </div>
      </PrivacyCard>

      {/* Save / Cancel floating bar */}
      {isDirty && (
        <div style={{
          display: 'flex', justifyContent: 'flex-end', gap: 'var(--dc-space-3)',
          padding: 'var(--dc-space-3) var(--dc-space-4)',
          background: 'var(--dc-bg-glass)',
          backdropFilter: 'blur(var(--dc-glass-blur-md))',
          borderRadius: '14px',
          border: '1px solid var(--dc-border-default)',
          boxShadow: '0 -4px 12px rgba(0,0,0,0.2)',
        }}>
          <button className="dc-btn" onClick={handleCancel} disabled={saving}>Cancel</button>
          <button className="dc-btn primary" onClick={handleSave} disabled={saving}>
            {saving ? 'Saving...' : 'Save Privacy Settings'}
          </button>
        </div>
      )}

      <style>{`
        @keyframes shieldPulse {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.04); }
        }
        @media (prefers-reduced-motion: reduce) {
          *, *::before, *::after { animation: none !important; }
        }
      `}</style>
    </div>
  );
}

// Helper component for status lines (memoized for performance)
const StatusLine = memo(({ active, label }) => (
  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--dc-text-secondary)' }}>
    <span style={{
      width: '6px', height: '6px', borderRadius: '50%',
      backgroundColor: active ? 'var(--dc-success)' : 'var(--dc-text-disabled)',
      boxShadow: active ? `0 0 6px var(--dc-success-glow)` : 'none',
    }} />
    {label}: {active ? 'Active' : 'Inactive'}
  </div>
));