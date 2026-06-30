// DevCloudIdentityCore.jsx
// STAGE 5 REFINED: Ultra‑Polished Identity Core – Futuristic Digital Identity Command Center
// Full quality pass: cinematic depth, immersive avatar, fluid editing, refined cards, optimized performance.

import React, { useState, useEffect, useRef, useCallback } from 'react';

export default function DevCloudIdentityCore({ identity: initialIdentity, onSave, onCancel }) {
  // ---------- local state ----------
  const [draft, setDraft] = useState({ ...initialIdentity });
  const [saving, setSaving] = useState(false);
  const [mounted, setMounted] = useState(false);
  const avatarInputRef = useRef(null);

  const isDirty = JSON.stringify(draft) !== JSON.stringify(initialIdentity);

  useEffect(() => {
    const t = setTimeout(() => setMounted(true), 100);
    return () => clearTimeout(t);
  }, []);

  const updateField = useCallback((field, value) => {
    setDraft(prev => ({ ...prev, [field]: value }));
  }, []);

  const handleSave = () => {
    setSaving(true);
    setTimeout(() => {
      onSave?.(draft);
      setSaving(false);
    }, 600);
  };

  const handleCancel = () => {
    setDraft({ ...initialIdentity });
    onCancel?.();
  };

  const handleAvatarChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      updateField('avatar', url);
    }
  };

  // ───── sub‑components ─────
  const AvatarSection = () => (
    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--dc-space-5)', flexWrap: 'wrap' }}>
      <div
        style={{
          position: 'relative',
          width: 'clamp(110px, 16vw, 140px)',
          height: 'clamp(110px, 16vw, 140px)',
          borderRadius: '50%',
          cursor: 'pointer',
          transition: 'transform 0.4s cubic-bezier(0.34, 1.56, 0.64, 1)',
        }}
        onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.06)'}
        onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}
        onClick={() => avatarInputRef.current?.click()}
      >
        <div style={{
          position: 'absolute', inset: '-4px', borderRadius: '50%',
          padding: '3px',
          background: 'conic-gradient(from 90deg, var(--dc-accent), var(--dc-accent-secondary), var(--dc-accent), transparent, var(--dc-accent))',
          animation: 'avatarOuterRing 6s linear infinite',
          mask: 'radial-gradient(farthest-side, transparent calc(100% - 3px), black calc(100% - 3px))',
          WebkitMask: 'radial-gradient(farthest-side, transparent calc(100% - 3px), black calc(100% - 3px))',
        }} />
        <div style={{
          position: 'absolute', inset: '-10px', borderRadius: '50%',
          border: '1px solid rgba(0,240,255,0.2)',
          animation: 'avatarMiddleGlow 3.5s ease-in-out infinite',
        }} />
        <div style={{
          position: 'absolute', inset: '-16px', borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(0,240,255,0.08) 0%, transparent 70%)',
          animation: 'avatarAmbientPulse 4s ease-in-out infinite',
        }} />
        <div style={{
          width: '100%', height: '100%', borderRadius: '50%',
          background: 'var(--dc-bg-deep)',
          border: '2px solid rgba(0,240,255,0.4)',
          overflow: 'hidden',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          position: 'relative', zIndex: 1,
          boxShadow: '0 0 25px rgba(0,240,255,0.25), 0 0 60px rgba(139,92,246,0.15)',
        }}>
          {draft.avatar ? (
            <img src={draft.avatar} alt="avatar" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          ) : (
            <span style={{ fontSize: '3rem', fontWeight: 'var(--dc-weight-bold)', color: 'var(--dc-accent)', textShadow: '0 0 20px var(--dc-accent-glow)' }}>
              {draft.name?.charAt(0) || 'U'}
            </span>
          )}
        </div>
        {draft.verified && (
          <div style={{
            position: 'absolute', bottom: '8px', right: '8px',
            width: 'clamp(22px, 3.5vw, 28px)', height: 'clamp(22px, 3.5vw, 28px)',
            borderRadius: '50%', background: 'var(--dc-success)',
            border: '2px solid var(--dc-bg-deep)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: '0 0 12px var(--dc-success-glow)',
            zIndex: 2,
          }}>
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="3.5"><polyline points="20 6 9 17 4 12"/></svg>
          </div>
        )}
        <input type="file" accept="image/*" ref={avatarInputRef} onChange={handleAvatarChange} style={{ display: 'none' }} />
      </div>
      <div>
        <div style={{ fontSize: 'var(--dc-text-card-title)', fontWeight: 'var(--dc-weight-semibold)', marginBottom: '4px' }}>
          Profile Picture
        </div>
        <div style={{ fontSize: 'var(--dc-text-caption)', color: 'var(--dc-text-secondary)', maxWidth: '260px' }}>
          Click the avatar to upload a new image. The holographic ring reflects your premium status.
        </div>
      </div>
    </div>
  );

  const FieldRow = ({ label, field, type = 'text', placeholder, disabled = false }) => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
      <label style={{ fontSize: 'var(--dc-text-label)', color: 'var(--dc-text-secondary)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
        {label}
      </label>
      {type === 'textarea' ? (
        <textarea
          className="dc-input"
          rows={3}
          value={draft[field] || ''}
          onChange={e => updateField(field, e.target.value)}
          placeholder={placeholder}
          disabled={disabled}
        />
      ) : (
        <input
          className="dc-input"
          type={type}
          value={draft[field] || ''}
          onChange={e => updateField(field, e.target.value)}
          placeholder={placeholder}
          disabled={disabled}
        />
      )}
    </div>
  );

  const IdentityCard = ({ title, icon, color = 'var(--dc-accent)', children }) => (
    <div style={{
      background: 'var(--dc-bg-glass)',
      backdropFilter: 'blur(var(--dc-glass-blur-md)) saturate(var(--dc-glass-saturation))',
      WebkitBackdropFilter: 'blur(var(--dc-glass-blur-md)) saturate(var(--dc-glass-saturation))',
      border: '1px solid var(--dc-border-default)',
      borderRadius: '20px',
      padding: 'var(--dc-space-4)',
      display: 'flex', flexDirection: 'column',
      boxShadow: '0 6px 20px rgba(0,0,0,0.45)',
      transition: 'border-color 0.3s, box-shadow 0.3s',
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--dc-space-2)', marginBottom: 'var(--dc-space-3)' }}>
        {icon && <span style={{ color, fontSize: '1.2em' }}>{icon}</span>}
        <span style={{ fontSize: 'var(--dc-text-card-title)', fontWeight: 'var(--dc-weight-semibold)' }}>{title}</span>
      </div>
      {children}
    </div>
  );

  const ProgressRing = ({ value, color, size = 60, strokeWidth = 4 }) => {
    const radius = (size - strokeWidth) / 2;
    const circumference = 2 * Math.PI * radius;
    const offset = circumference - (value / 100) * circumference;
    return (
      <div style={{ position: 'relative', width: size, height: size }}>
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{ transform: 'rotate(-90deg)' }}>
          <circle cx={size/2} cy={size/2} r={radius} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth={strokeWidth} />
          <circle cx={size/2} cy={size/2} r={radius} fill="none" stroke={color} strokeWidth={strokeWidth}
            strokeLinecap="round" strokeDasharray={circumference} strokeDashoffset={offset}
            style={{ transition: 'stroke-dashoffset 1.2s cubic-bezier(0.16, 1, 0.3, 1)', filter: `drop-shadow(0 0 8px ${color}80)` }} />
        </svg>
        <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '13px', fontWeight: 'var(--dc-weight-bold)', color, textShadow: `0 0 8px ${color}60` }}>
          {value}%
        </div>
      </div>
    );
  };

  return (
    <div style={{
      display: 'flex', flexDirection: 'column', gap: 'var(--dc-section-gap)',
      opacity: mounted ? 1 : 0,
      transform: mounted ? 'translateY(0)' : 'translateY(12px)',
      transition: 'opacity 0.5s cubic-bezier(0.16, 1, 0.3, 1), transform 0.5s cubic-bezier(0.16, 1, 0.3, 1)',
      willChange: 'opacity, transform',
    }}>
      <h2 style={{ fontSize: 'var(--dc-text-section)', fontWeight: 'var(--dc-weight-semibold)', margin: 0, letterSpacing: '-0.01em' }}>
        🆔 Identity Core
      </h2>

      <div style={{
        display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 'var(--dc-space-5)',
      }}>
        {/* Left: Avatar + editing fields */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--dc-space-4)' }}>
          <AvatarSection />
          <FieldRow label="Display Name" field="name" />
          <FieldRow label="Username" field="username" disabled />
          <FieldRow label="Email" field="email" type="email" />
          <FieldRow label="Bio" field="bio" type="textarea" placeholder="Write a short bio..." />
          <FieldRow label="Role" field="role" />
          <div style={{ display: 'flex', gap: 'var(--dc-space-3)' }}>
            <div style={{ flex: 1 }}>
              <label style={{ fontSize: 'var(--dc-text-label)', color: 'var(--dc-text-secondary)', textTransform: 'uppercase' }}>Visibility</label>
              <select className="dc-input" value={draft.visibility || 'public'} onChange={e => updateField('visibility', e.target.value)}>
                <option value="public">Public</option>
                <option value="private">Private</option>
              </select>
            </div>
            <div style={{ flex: 1 }}>
              <label style={{ fontSize: 'var(--dc-text-label)', color: 'var(--dc-text-secondary)', textTransform: 'uppercase' }}>Tags</label>
              <input className="dc-input" value={draft.tags?.join(', ') || ''} onChange={e => updateField('tags', e.target.value.split(',').map(s => s.trim()))}
                placeholder="developer, cloud, AI" />
            </div>
          </div>
        </div>

        {/* Right: Identity cards */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--dc-space-4)' }}>
          <IdentityCard title="Profile Strength" color="var(--dc-success)" icon="📊">
            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--dc-space-4)' }}>
              <ProgressRing value={draft.profileStrength || 75} color="var(--dc-success)" size={60} />
              <div>
                <div style={{ fontSize: 'var(--dc-text-body)' }}>{draft.profileStrength || 75}% complete</div>
                <div style={{ fontSize: 'var(--dc-text-caption)', color: 'var(--dc-text-secondary)' }}>Add details to boost your identity</div>
              </div>
            </div>
          </IdentityCard>

          <IdentityCard title="Trust & Reputation" color="var(--dc-accent)" icon="🛡️">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={{ fontSize: 'var(--dc-text-body)' }}>Trust Score: {draft.trustScore}%</div>
                <div style={{ fontSize: 'var(--dc-text-caption)', color: 'var(--dc-text-secondary)' }}>Based on verification & activity</div>
              </div>
              <ProgressRing value={draft.trustScore || 90} color="var(--dc-accent)" size={50} />
            </div>
          </IdentityCard>

          <IdentityCard title="AI Presence" color="var(--dc-accent-secondary)" icon="🤖">
            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--dc-space-3)' }}>
              <div className={`dc-toggle ${draft.aiPresence ? 'on' : ''}`} onClick={() => updateField('aiPresence', !draft.aiPresence)}>
                <div className="dc-toggle-knob" />
              </div>
              <span style={{ fontSize: 'var(--dc-text-body)' }}>
                {draft.aiPresence ? 'AI Persona Active' : 'AI Persona Off'}
              </span>
            </div>
          </IdentityCard>

          <IdentityCard title="Reputation Level" color="var(--dc-warning)" icon="⭐">
            <div style={{ fontSize: 'var(--dc-text-body)' }}>
              {draft.reputation || 'Elite Developer'} • Level {draft.level || 5}
            </div>
          </IdentityCard>
        </div>
      </div>

      {/* Save / Cancel bar */}
      {isDirty && (
        <div style={{
          display: 'flex', justifyContent: 'flex-end', gap: 'var(--dc-space-3)',
          marginTop: 'var(--dc-space-4)',
          padding: 'var(--dc-space-3) var(--dc-space-4)',
          background: 'var(--dc-bg-glass)',
          backdropFilter: 'blur(var(--dc-glass-blur-md))',
          borderRadius: '14px',
          border: '1px solid var(--dc-border-default)',
          boxShadow: '0 -4px 12px rgba(0,0,0,0.2)',
        }}>
          <button className="dc-btn" onClick={handleCancel} disabled={saving}>Cancel</button>
          <button className="dc-btn primary" onClick={handleSave} disabled={saving}>
            {saving ? (
              <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                Saving...
                <span style={{ display: 'inline-block', width: '14px', height: '14px', border: '2px solid rgba(0,0,0,0.3)', borderTopColor: '#000', borderRadius: '50%', animation: 'spin 0.6s linear infinite' }} />
              </span>
            ) : 'Save Identity'}
          </button>
        </div>
      )}

      {/* Keyframes */}
      <style>{`
        @keyframes avatarOuterRing { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }
        @keyframes avatarMiddleGlow { 0%, 100% { transform: scale(1); opacity: 0.4; } 50% { transform: scale(1.05); opacity: 0.8; } }
        @keyframes avatarAmbientPulse { 0%, 100% { opacity: 0.5; transform: scale(1); } 50% { opacity: 1; transform: scale(1.1); } }
        @keyframes spin { to { transform: rotate(360deg); } }
        @media (prefers-reduced-motion: reduce) {
          *, *::before, *::after { animation: none !important; transition: none !important; }
        }
      `}</style>
    </div>
  );
}