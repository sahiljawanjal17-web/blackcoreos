// DevCloudDeviceIntelligence.jsx
// STAGE 8 REFINED: Ultra‑Polished AI Device Neural Network – Living, Secure, Production‑Ready

import React, { useState, useEffect, useRef, useCallback, memo } from 'react';

/**
 * Props:
 *   devices: Array<{
 *     id: string,
 *     name: string,
 *     type: 'laptop' | 'phone' | 'tablet' | 'desktop' | 'server',
 *     os: string,
 *     ip: string,
 *     location: string,
 *     lastActive: string,
 *     trustLevel: 'trusted' | 'new' | 'unverified' | 'suspicious',
 *     online: boolean,
 *     syncStatus: 'synced' | 'syncing' | 'error',
 *     healthScore: number (0-100),
 *     sessionCount?: number,
 *     behavior?: string,
 *   }>,
 *   onRevoke: (id) => void,
 *   onToggleTrust: (id, trustLevel) => void,
 *   onRename: (id, newName) => void,
 *   onScan: (id) => void,
 */
export default function DevCloudDeviceIntelligence({
  devices: initialDevices,
  onRevoke,
  onToggleTrust,
  onRename,
  onScan,
}) {
  const [devices, setDevices] = useState(initialDevices);
  const [mounted, setMounted] = useState(false);
  const [filter, setFilter] = useState('all'); // all | trusted | unverified | suspicious

  useEffect(() => {
    const t = setTimeout(() => setMounted(true), 80);
    return () => clearTimeout(t);
  }, []);

  // Simulated real‑time micro‑updates (lightweight)
  useEffect(() => {
    if (!mounted) return;
    const interval = setInterval(() => {
      setDevices(prev =>
        prev.map(device => ({
          ...device,
          healthScore: device.online
            ? Math.min(100, Math.max(0, device.healthScore + (Math.random() - 0.5) * 2))
            : device.healthScore,
        }))
      );
    }, 4000);
    return () => clearInterval(interval);
  }, [mounted]);

  const filteredDevices = devices.filter(device => {
    if (filter === 'all') return true;
    return device.trustLevel === filter;
  });

  // ───── Handlers ─────
  const handleRevoke = useCallback(
    id => {
      onRevoke?.(id);
      setDevices(prev => prev.filter(d => d.id !== id));
    },
    [onRevoke]
  );

  const handleTrustChange = useCallback(
    (id, newTrust) => {
      onToggleTrust?.(id, newTrust);
      setDevices(prev =>
        prev.map(d => (d.id === id ? { ...d, trustLevel: newTrust } : d))
      );
    },
    [onToggleTrust]
  );

  const handleRename = useCallback(
    id => {
      const newName = prompt('Enter new device name:');
      if (newName?.trim()) {
        onRename?.(id, newName.trim());
        setDevices(prev =>
          prev.map(d => (d.id === id ? { ...d, name: newName.trim() } : d))
        );
      }
    },
    [onRename]
  );

  const handleScan = useCallback(
    id => {
      onScan?.(id);
      setDevices(prev =>
        prev.map(d => (d.id === id ? { ...d, syncStatus: 'syncing' } : d))
      );
      setTimeout(() => {
        setDevices(prev =>
          prev.map(d =>
            d.id === id ? { ...d, syncStatus: 'synced', healthScore: 100 } : d
          )
        );
      }, 1500);
    },
    [onScan]
  );

  // ───── Sub‑components ─────
  const DeviceCard = memo(({ device }) => {
    const trustColors = {
      trusted: 'var(--dc-success)',
      new: 'var(--dc-accent)',
      unverified: 'var(--dc-warning)',
      suspicious: 'var(--dc-error)',
    };
    const trustColor = trustColors[device.trustLevel] || 'var(--dc-text-disabled)';
    const onlineColor = device.online ? 'var(--dc-success)' : 'var(--dc-text-disabled)';

    return (
      <div
        style={{
          background: 'var(--dc-bg-glass)',
          backdropFilter: 'blur(var(--dc-glass-blur-md)) saturate(var(--dc-glass-saturation))',
          WebkitBackdropFilter: 'blur(var(--dc-glass-blur-md)) saturate(var(--dc-glass-saturation))',
          border: `1px solid var(--dc-border-default)`,
          borderRadius: '20px',
          padding: 'var(--dc-space-4)',
          display: 'flex',
          flexDirection: 'column',
          gap: 'var(--dc-space-3)',
          boxShadow: '0 6px 20px rgba(0,0,0,0.5)',
          transition: 'border-color 0.25s, box-shadow 0.25s, transform 0.2s',
          position: 'relative',
          overflow: 'hidden',
        }}
        onMouseEnter={e => {
          e.currentTarget.style.borderColor = trustColor;
          e.currentTarget.style.boxShadow = `0 8px 25px rgba(0,0,0,0.6), 0 0 18px ${trustColor}40`;
          e.currentTarget.style.transform = 'translateY(-2px)';
        }}
        onMouseLeave={e => {
          e.currentTarget.style.borderColor = 'var(--dc-border-default)';
          e.currentTarget.style.boxShadow = '0 6px 20px rgba(0,0,0,0.5)';
          e.currentTarget.style.transform = 'translateY(0)';
        }}
      >
        {/* Neural activity indicator (subtle ring) */}
        {device.online && (
          <div
            style={{
              position: 'absolute',
              top: -2,
              right: -2,
              width: '14px',
              height: '14px',
              borderRadius: '50%',
              border: `1.5px solid ${onlineColor}`,
              animation: 'neuralPing 1.8s ease-in-out infinite',
              opacity: 0.8,
            }}
          />
        )}

        {/* Header: Icon, name, online */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--dc-space-3)' }}>
          <div
            style={{
              width: '46px',
              height: '46px',
              borderRadius: '14px',
              background: `${trustColor}15`,
              border: `1px solid ${trustColor}40`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: `0 0 12px ${trustColor}30`,
              position: 'relative',
            }}
          >
            <DeviceIcon type={device.type} color={trustColor} />
            {/* Mini online pulse */}
            {device.online && (
              <span
                style={{
                  position: 'absolute',
                  bottom: -2,
                  right: -2,
                  width: '8px',
                  height: '8px',
                  borderRadius: '50%',
                  backgroundColor: onlineColor,
                  boxShadow: `0 0 6px ${onlineColor}`,
                  animation: 'statusPulse 2s infinite',
                }}
              />
            )}
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 'var(--dc-text-body)', fontWeight: 'var(--dc-weight-semibold)', marginBottom: '2px' }}>
              {device.name}
            </div>
            <div style={{ fontSize: 'var(--dc-text-caption)', color: 'var(--dc-text-secondary)' }}>
              {device.os} · {device.ip}
            </div>
            <div style={{ fontSize: '10px', color: 'var(--dc-text-disabled)', marginTop: '2px' }}>
              ID: {device.id.slice(0, 8)}...
            </div>
          </div>
        </div>

        {/* Health ring + sync */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <CircularHealth value={device.healthScore} color={device.healthScore > 75 ? 'var(--dc-success)' : device.healthScore > 50 ? 'var(--dc-warning)' : 'var(--dc-error)'} />
            <div>
              <div style={{ fontSize: 'var(--dc-text-caption)', color: 'var(--dc-text-secondary)' }}>Health</div>
              <div style={{ fontSize: 'var(--dc-text-caption)', fontWeight: 'var(--dc-weight-medium)' }}>{Math.round(device.healthScore)}%</div>
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
            <span style={{
              width: '6px', height: '6px', borderRadius: '50%',
              backgroundColor: device.syncStatus === 'synced' ? 'var(--dc-success)' : device.syncStatus === 'syncing' ? 'var(--dc-accent)' : 'var(--dc-error)',
              boxShadow: `0 0 6px ${device.syncStatus === 'synced' ? 'var(--dc-success)' : device.syncStatus === 'syncing' ? 'var(--dc-accent)' : 'var(--dc-error)'}`,
              animation: device.syncStatus === 'syncing' ? 'spin 1s linear infinite' : 'none',
            }} />
            <span style={{ fontSize: 'var(--dc-text-caption)', color: 'var(--dc-text-secondary)' }}>{device.syncStatus}</span>
          </div>
        </div>

        {/* Trust & Location */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{
            fontSize: 'var(--dc-text-caption)',
            fontWeight: 'var(--dc-weight-semibold)',
            color: trustColor,
            textTransform: 'uppercase',
            letterSpacing: '0.04em',
            background: `${trustColor}12`,
            padding: '2px 8px',
            borderRadius: '6px',
          }}>
            {device.trustLevel}
          </span>
          <div style={{ display: 'flex', alignItems: 'center', gap: '4px', color: 'var(--dc-text-secondary)', fontSize: 'var(--dc-text-caption)' }}>
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="10" r="3"/><path d="M12 2a8 8 0 0 0-8 8c0 6 8 14 8 14s8-8 8-14a8 8 0 0 0-8-8z"/></svg>
            {device.location}
          </div>
        </div>

        {/* Session behavior summary (if available) */}
        {device.sessionCount !== undefined && (
          <div style={{ display: 'flex', gap: 'var(--dc-space-3)', fontSize: 'var(--dc-text-caption)', color: 'var(--dc-text-secondary)' }}>
            <span>🕒 {device.lastActive}</span>
            <span>📊 {device.sessionCount} sessions</span>
            {device.behavior && <span>🧠 {device.behavior}</span>}
          </div>
        )}

        {/* Actions */}
        <div style={{ display: 'flex', gap: 'var(--dc-space-2)', marginTop: '4px', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: 'var(--dc-space-2)' }}>
          <select
            className="dc-input"
            value={device.trustLevel}
            onChange={e => handleTrustChange(device.id, e.target.value)}
            style={{ padding: '4px 8px', fontSize: 'var(--dc-text-caption)', height: 'auto', flex: 1 }}
            onClick={e => e.stopPropagation()}
          >
            <option value="trusted">Trusted</option>
            <option value="new">New</option>
            <option value="unverified">Unverified</option>
            <option value="suspicious">Suspicious</option>
          </select>
          <button className="dc-btn" style={{ padding: '4px 8px', fontSize: 'var(--dc-text-caption)' }} onClick={(e) => { e.stopPropagation(); handleRename(device.id); }}>
            Rename
          </button>
          <button className="dc-btn" style={{ padding: '4px 8px', fontSize: 'var(--dc-text-caption)' }} onClick={(e) => { e.stopPropagation(); handleScan(device.id); }}>
            Scan
          </button>
          <button className="dc-btn danger" style={{ padding: '4px 8px', fontSize: 'var(--dc-text-caption)' }} onClick={(e) => { e.stopPropagation(); handleRevoke(device.id); }}>
            Revoke
          </button>
        </div>
      </div>
    );
  });

  // Circular health micro component
  const CircularHealth = ({ value, color, size = 36 }) => {
    const radius = (size - 4) / 2;
    const circumference = 2 * Math.PI * radius;
    const offset = circumference - (value / 100) * circumference;
    return (
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{ transform: 'rotate(-90deg)' }}>
        <circle cx={size/2} cy={size/2} r={radius} fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="3" />
        <circle
          cx={size/2} cy={size/2} r={radius}
          fill="none" stroke={color} strokeWidth="3"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{
            transition: 'stroke-dashoffset 0.4s ease',
            filter: `drop-shadow(0 0 4px ${color}80)`,
          }}
        />
      </svg>
    );
  };

  const DeviceIcon = ({ type, color }) => {
    const size = 20;
    const icons = {
      laptop: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8"><rect x="2" y="3" width="20" height="14" rx="2"/><path d="M2 19h20"/></svg>,
      phone: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8"><rect x="5" y="2" width="14" height="20" rx="2"/><line x1="12" y1="18" x2="12" y2="18"/></svg>,
      tablet: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8"><rect x="4" y="2" width="16" height="20" rx="2"/></svg>,
      desktop: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8"><rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8"/><path d="M12 17v4"/></svg>,
      server: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8"><rect x="2" y="2" width="20" height="8" rx="2"/><rect x="2" y="14" width="20" height="8" rx="2"/><circle cx="6" cy="6" r="1" fill={color}/><circle cx="6" cy="18" r="1" fill={color}/></svg>,
    };
    return icons[type] || icons.laptop;
  };

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: 'var(--dc-section-gap)',
        opacity: mounted ? 1 : 0,
        transform: mounted ? 'translateY(0)' : 'translateY(10px)',
        transition: 'opacity 0.45s cubic-bezier(0.16, 1, 0.3, 1), transform 0.45s cubic-bezier(0.16, 1, 0.3, 1)',
        willChange: 'opacity, transform',
      }}
    >
      <h2 style={{ fontSize: 'var(--dc-text-section)', fontWeight: 'var(--dc-weight-semibold)', margin: 0, letterSpacing: '-0.02em', display: 'flex', alignItems: 'center', gap: 'var(--dc-space-2)' }}>
        <span style={{ color: 'var(--dc-accent)' }}>📱</span> Device Intelligence
      </h2>

      {/* Neural summary ring + filter */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--dc-space-4)', flexWrap: 'wrap', background: 'var(--dc-bg-glass)', backdropFilter: 'blur(var(--dc-glass-blur-sm))', borderRadius: '16px', padding: 'var(--dc-space-4)', border: '1px solid var(--dc-border-default)' }}>
        {[
          { label: 'Total', value: devices.length, color: 'var(--dc-accent)' },
          { label: 'Trusted', value: devices.filter(d => d.trustLevel === 'trusted').length, color: 'var(--dc-success)' },
          { label: 'Online', value: devices.filter(d => d.online).length, color: 'var(--dc-success)' },
          { label: 'Alerts', value: devices.filter(d => d.trustLevel === 'suspicious').length, color: 'var(--dc-error)' },
        ].map(stat => (
          <div key={stat.label} style={{ flex: 1, minWidth: '100px', textAlign: 'center', padding: 'var(--dc-space-3)', background: 'rgba(0,0,0,0.2)', borderRadius: '12px' }}>
            <div style={{ fontSize: 'var(--dc-text-caption)', color: 'var(--dc-text-secondary)' }}>{stat.label}</div>
            <div style={{ fontSize: 'var(--dc-text-card-title)', fontWeight: 'var(--dc-weight-bold)', color: stat.color }}>{stat.value}</div>
          </div>
        ))}
        {/* Filter buttons */}
        <div style={{ display: 'flex', gap: 'var(--dc-space-2)', marginLeft: 'auto' }}>
          {['all', 'trusted', 'unverified', 'suspicious'].map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className="dc-btn"
              style={{
                padding: '6px 14px',
                fontSize: 'var(--dc-text-caption)',
                background: filter === f ? 'var(--dc-accent-soft)' : 'transparent',
                borderColor: filter === f ? 'var(--dc-accent)' : 'var(--dc-border-default)',
                color: filter === f ? 'var(--dc-accent)' : 'var(--dc-text-secondary)',
              }}
            >
              {f.charAt(0).toUpperCase() + f.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* Device grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 'var(--dc-space-4)' }}>
        {filteredDevices.map(device => (
          <DeviceCard key={device.id} device={device} />
        ))}
        {filteredDevices.length === 0 && (
          <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: 'var(--dc-space-6)', color: 'var(--dc-text-secondary)' }}>
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><rect x="4" y="2" width="16" height="20" rx="2"/><line x1="12" y1="18" x2="12" y2="18"/></svg>
            <p>No devices matching filter</p>
          </div>
        )}
      </div>

      <style>{`
        @keyframes neuralPing {
          0% { transform: scale(1); opacity: 0.8; }
          100% { transform: scale(2.5); opacity: 0; }
        }
        @keyframes statusPulse {
          0%, 100% { opacity: 0.7; }
          50% { opacity: 1; }
        }
        @keyframes spin { to { transform: rotate(360deg); } }
        @media (prefers-reduced-motion: reduce) {
          *, *::before, *::after { animation: none !important; }
        }
      `}</style>
    </div>
  );
}