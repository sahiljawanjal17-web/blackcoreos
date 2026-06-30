// DevCloudBackupVault.jsx
// STAGE 9 REFINED: Ultra‑Polished Cloud‑Grade Backup Vault – Premium, Smooth, Production‑Ready

import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';

// ───── Utility: Simple diff (shallow) ─────
function computeDiff(oldState, newState) {
  const diff = {};
  for (const key of Object.keys(newState)) {
    if (JSON.stringify(oldState[key]) !== JSON.stringify(newState[key])) {
      diff[key] = newState[key];
    }
  }
  return diff;
}

function simpleHash(str) {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash |= 0;
  }
  return hash.toString(16);
}

export default function DevCloudBackupVault({
  currentState,
  onRestore,
  internalPasswordEnabled = false,
  verifyPassword = async () => false,
}) {
  // ───── Backup storage ─────
  const [backups, setBackups] = useState(() => {
    try {
      const saved = localStorage.getItem('devcloud_backups');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Persist backups to localStorage
  useEffect(() => {
    localStorage.setItem('devcloud_backups', JSON.stringify(backups));
  }, [backups]);

  // UI state
  const [selectedId, setSelectedId] = useState(null);
  const [restoreMode, setRestoreMode] = useState(null);
  const [partialModules, setPartialModules] = useState([]);
  const [showImport, setShowImport] = useState(false);
  const [isRestoring, setIsRestoring] = useState(false);
  const [creationHighlight, setCreationHighlight] = useState(null);
  const fileInputRef = useRef(null);
  const timelineRef = useRef(null);

  // ───── Create snapshot ─────
  const createSnapshot = useCallback(
    (trigger = 'manual', label = 'Manual backup') => {
      const lastBackup = backups[0];
      const diff = lastBackup ? computeDiff(lastBackup.state, currentState) : currentState;
      const snapshot = {
        id: crypto.randomUUID(),
        timestamp: Date.now(),
        version: backups.length + 1,
        trigger,
        label,
        state: JSON.parse(JSON.stringify(currentState)),
        diff,
        metadata: {
          totalChanges: Object.keys(diff).length,
          modulesAffected: Object.keys(diff),
          integrityHash: simpleHash(JSON.stringify(currentState)),
        },
      };
      setBackups(prev => [snapshot, ...prev]);
      setCreationHighlight(snapshot.id);
      setTimeout(() => setCreationHighlight(null), 2000);
      return snapshot;
    },
    [backups, currentState]
  );

  // ───── Auto‑backup engine ─────
  const autoBackupRef = useRef(null);
  const lastAutoTimeRef = useRef(0);

  useEffect(() => {
    if (!currentState) return;
    if (autoBackupRef.current) clearTimeout(autoBackupRef.current);
    autoBackupRef.current = setTimeout(() => {
      const now = Date.now();
      if (now - lastAutoTimeRef.current > 30000) {
        createSnapshot('auto', 'Automatic backup');
        lastAutoTimeRef.current = now;
      }
    }, 2000);
    return () => {
      if (autoBackupRef.current) clearTimeout(autoBackupRef.current);
    };
  }, [currentState, createSnapshot]);

  // ───── Security gate ─────
  const withSecurity = useCallback(
    async (action) => {
      if (internalPasswordEnabled) {
        const ok = await verifyPassword();
        if (!ok) return false;
      }
      await action();
      return true;
    },
    [internalPasswordEnabled, verifyPassword]
  );

  // ───── Restore engine ─────
  const handleRestore = useCallback(
    async (mode) => {
      const backup = backups.find(b => b.id === selectedId);
      if (!backup) return;
      setIsRestoring(true);
      await withSecurity(async () => {
        if (mode === 'full') {
          onRestore(backup.state);
        } else {
          const merged = { ...currentState };
          partialModules.forEach(module => {
            if (backup.state[module] !== undefined) {
              merged[module] = backup.state[module];
            }
          });
          onRestore(merged);
        }
        setIsRestoring(false);
        setRestoreMode(null);
        setPartialModules([]);
      });
      if (!internalPasswordEnabled) setIsRestoring(false); // fallback
    },
    [backups, selectedId, currentState, partialModules, onRestore, withSecurity, internalPasswordEnabled]
  );

  // ───── Delete backup ─────
  const handleDelete = useCallback(
    async (id) => {
      await withSecurity(async () => {
        setBackups(prev => prev.filter(b => b.id !== id));
        if (selectedId === id) setSelectedId(null);
      });
    },
    [selectedId, withSecurity]
  );

  // ───── Export ─────
  const handleExport = useCallback(
    (includeHistory = true) => {
      const data = {
        format: 'devcloud-backup-v1',
        exportedAt: Date.now(),
        snapshot: includeHistory ? backups : [backups.find(b => b.id === selectedId)].filter(Boolean),
      };
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `devcloud-backup-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
    },
    [backups, selectedId]
  );

  // ───── Import ─────
  const handleImport = useCallback(
    async (file) => {
      try {
        const text = await file.text();
        const data = JSON.parse(text);
        if (!data.format || data.format !== 'devcloud-backup-v1' || !Array.isArray(data.snapshot)) {
          throw new Error('Invalid backup file');
        }
        await withSecurity(async () => {
          const existingIds = new Set(backups.map(b => b.id));
          const newBackups = data.snapshot.filter(b => !existingIds.has(b.id));
          setBackups(prev => [...newBackups, ...prev]);
          setShowImport(false);
          if (newBackups.length > 0) {
            onRestore(newBackups[0].state);
          }
        });
      } catch (err) {
        alert('Invalid backup file. Import failed.');
      }
    },
    [backups, onRestore, withSecurity]
  );

  // ───── Derived ─────
  const selectedBackup = useMemo(() => backups.find(b => b.id === selectedId), [backups, selectedId]);
  const availableModules = selectedBackup
    ? Object.keys(selectedBackup.state).filter(key => typeof selectedBackup.state[key] === 'object')
    : [];

  return (
    <div style={{
      display: 'flex', flexDirection: 'column', gap: 'var(--dc-section-gap)',
      height: '100%', position: 'relative',
    }}>
      <h2 style={{ fontSize: 'var(--dc-text-section)', fontWeight: 'var(--dc-weight-semibold)', margin: 0, letterSpacing: '-0.01em' }}>
        🔒 Backup Vault
      </h2>

      <div style={{ display: 'flex', gap: 'var(--dc-space-4)', flex: 1, minHeight: 0 }}>
        {/* ─── Left: Timeline ─── */}
        <div
          ref={timelineRef}
          style={{
            flex: 1, minWidth: '220px', maxWidth: '280px',
            overflowY: 'auto', background: 'var(--dc-bg-glass)',
            backdropFilter: 'blur(var(--dc-glass-blur-md))',
            WebkitBackdropFilter: 'blur(var(--dc-glass-blur-md))',
            borderRadius: '18px', padding: 'var(--dc-space-3)',
            border: '1px solid var(--dc-border-default)',
            boxShadow: '0 4px 15px rgba(0,0,0,0.4)',
          }}
        >
          <div style={{ fontSize: 'var(--dc-text-body)', fontWeight: 'var(--dc-weight-semibold)', marginBottom: 'var(--dc-space-3)', paddingLeft: '4px' }}>
            Version History
          </div>
          {backups.map(backup => (
            <div
              key={backup.id}
              onClick={() => setSelectedId(backup.id)}
              style={{
                padding: 'var(--dc-space-2) var(--dc-space-3)',
                marginBottom: '6px',
                borderRadius: '10px',
                cursor: 'pointer',
                background: selectedId === backup.id
                  ? 'var(--dc-accent-soft)'
                  : creationHighlight === backup.id
                  ? 'rgba(0,240,255,0.08)'
                  : 'transparent',
                border: selectedId === backup.id
                  ? '1px solid var(--dc-accent)'
                  : '1px solid transparent',
                transition: 'all 0.2s cubic-bezier(0.25, 0.46, 0.45, 0.94)',
                position: 'relative',
              }}
              onMouseEnter={e => {
                if (selectedId !== backup.id) {
                  e.currentTarget.style.background = 'rgba(255,255,255,0.03)';
                  e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)';
                }
              }}
              onMouseLeave={e => {
                if (selectedId !== backup.id) {
                  e.currentTarget.style.background = 'transparent';
                  e.currentTarget.style.borderColor = 'transparent';
                }
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{
                  width: '6px', height: '6px', borderRadius: '50%',
                  backgroundColor: backup.trigger === 'auto' ? 'var(--dc-success)' : backup.trigger === 'system' ? 'var(--dc-warning)' : 'var(--dc-accent)',
                  boxShadow: `0 0 6px ${backup.trigger === 'auto' ? 'var(--dc-success)' : backup.trigger === 'system' ? 'var(--dc-warning)' : 'var(--dc-accent)'}`,
                  transition: 'box-shadow 0.2s',
                }} />
                <span style={{ fontSize: 'var(--dc-text-body)', fontWeight: selectedId === backup.id ? 'var(--dc-weight-semibold)' : 'var(--dc-weight-medium)', flex: 1 }}>
                  v{backup.version} - {backup.label}
                </span>
              </div>
              <div style={{ fontSize: 'var(--dc-text-caption)', color: 'var(--dc-text-secondary)', marginLeft: '14px', marginTop: '2px' }}>
                {new Date(backup.timestamp).toLocaleString()}
              </div>
              {creationHighlight === backup.id && (
                <div style={{
                  position: 'absolute', inset: 0, borderRadius: 'inherit',
                  background: 'rgba(0,240,255,0.1)', animation: 'highlightFade 2s ease-out forwards',
                  pointerEvents: 'none',
                }} />
              )}
            </div>
          ))}
          {backups.length === 0 && (
            <div style={{ textAlign: 'center', color: 'var(--dc-text-secondary)', padding: 'var(--dc-space-4)' }}>
              No backups yet
            </div>
          )}
        </div>

        {/* ─── Center: Snapshot Preview ─── */}
        <div style={{
          flex: 2,
          background: 'var(--dc-bg-glass)',
          backdropFilter: 'blur(var(--dc-glass-blur-md))',
          WebkitBackdropFilter: 'blur(var(--dc-glass-blur-md))',
          borderRadius: '18px',
          padding: 'var(--dc-space-4)',
          border: '1px solid var(--dc-border-default)',
          boxShadow: '0 4px 15px rgba(0,0,0,0.4)',
          overflowY: 'auto',
          display: 'flex', flexDirection: 'column',
        }}>
          {selectedBackup ? (
            <>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 'var(--dc-space-4)', alignItems: 'flex-start' }}>
                <div>
                  <div style={{ fontSize: 'var(--dc-text-card-title)', fontWeight: 'var(--dc-weight-semibold)', marginBottom: '4px' }}>
                    Version {selectedBackup.version} — {selectedBackup.label}
                  </div>
                  <div style={{ fontSize: 'var(--dc-text-caption)', color: 'var(--dc-text-secondary)' }}>
                    {selectedBackup.trigger === 'auto' ? 'Automatic' : selectedBackup.trigger === 'system' ? 'System' : 'Manual'} · {new Date(selectedBackup.timestamp).toLocaleString()}
                  </div>
                  <div style={{ fontSize: 'var(--dc-text-caption)', color: 'var(--dc-text-secondary)', marginTop: '4px' }}>
                    Integrity: <span style={{ fontFamily: 'var(--dc-font-mono)', fontSize: '10px' }}>{selectedBackup.metadata.integrityHash}</span>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                  <button className="dc-btn" onClick={() => setRestoreMode('full')} disabled={isRestoring}>
                    {isRestoring && restoreMode === 'full' ? 'Restoring…' : 'Full Restore'}
                  </button>
                  <button className="dc-btn" onClick={() => setRestoreMode('partial')} disabled={isRestoring}>
                    Partial Restore
                  </button>
                  <button className="dc-btn" onClick={() => handleExport(false)}>
                    Export
                  </button>
                  <button className="dc-btn danger" onClick={() => handleDelete(selectedBackup.id)}>
                    Delete
                  </button>
                </div>
              </div>
              <div style={{ fontSize: 'var(--dc-text-body)', marginBottom: 'var(--dc-space-2)', color: 'var(--dc-text-secondary)' }}>
                Changed modules: {selectedBackup.metadata.modulesAffected.join(', ') || 'None'}
              </div>
              <div style={{
                background: 'rgba(0,0,0,0.3)',
                borderRadius: '14px',
                padding: 'var(--dc-space-3)',
                flex: 1,
                overflow: 'auto',
                fontSize: 'var(--dc-text-caption)',
                fontFamily: 'var(--dc-font-mono)',
                color: 'var(--dc-text-secondary)',
                border: '1px solid rgba(255,255,255,0.05)',
              }}>
                <pre style={{ margin: 0, whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>
                  {JSON.stringify(selectedBackup.state, null, 2)}
                </pre>
              </div>

              {/* Partial restore UI */}
              {restoreMode === 'partial' && (
                <div style={{
                  marginTop: 'var(--dc-space-4)',
                  padding: 'var(--dc-space-4)',
                  background: 'rgba(0,0,0,0.25)',
                  backdropFilter: 'blur(8px)',
                  borderRadius: '14px',
                  border: '1px solid var(--dc-border-default)',
                }}>
                  <div style={{ fontWeight: 'var(--dc-weight-semibold)', marginBottom: 'var(--dc-space-3)' }}>Select modules to restore:</div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    {availableModules.map(mod => (
                      <label key={mod} style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer', fontSize: 'var(--dc-text-body)' }}>
                        <input
                          type="checkbox"
                          checked={partialModules.includes(mod)}
                          onChange={(e) => {
                            if (e.target.checked) setPartialModules(prev => [...prev, mod]);
                            else setPartialModules(prev => prev.filter(m => m !== mod));
                          }}
                          style={{ accentColor: 'var(--dc-accent)', width: '16px', height: '16px' }}
                        />
                        {mod}
                      </label>
                    ))}
                  </div>
                  <div style={{ marginTop: 'var(--dc-space-4)', display: 'flex', gap: '10px' }}>
                    <button
                      className="dc-btn primary"
                      onClick={() => handleRestore('partial')}
                      disabled={partialModules.length === 0 || isRestoring}
                    >
                      {isRestoring ? 'Restoring…' : 'Restore Selected'}
                    </button>
                    <button className="dc-btn" onClick={() => { setRestoreMode(null); setPartialModules([]); }}>
                      Cancel
                    </button>
                  </div>
                </div>
              )}

              {/* Restoring overlay */}
              {isRestoring && (
                <div style={{
                  position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)',
                  borderRadius: '18px', display: 'flex', alignItems: 'center', justifyContent: 'center',
                  zIndex: 10, gap: '12px', color: 'var(--dc-accent)', fontSize: 'var(--dc-text-body)', fontWeight: 'var(--dc-weight-semibold)',
                }}>
                  <span style={{ display: 'inline-block', width: '20px', height: '20px', border: '2px solid rgba(0,240,255,0.3)', borderTopColor: 'var(--dc-accent)', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
                  Restoring snapshot…
                </div>
              )}
            </>
          ) : (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: 'var(--dc-text-secondary)', flexDirection: 'column', gap: '8px' }}>
              <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <ellipse cx="12" cy="5" rx="9" ry="3"/>
                <path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"/>
                <path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/>
              </svg>
              <span>Select a backup from the timeline to preview</span>
            </div>
          )}
        </div>

        {/* ─── Right: Actions ─── */}
        <div style={{
          flex: 0.8, minWidth: '170px', maxWidth: '220px',
          background: 'var(--dc-bg-glass)',
          backdropFilter: 'blur(var(--dc-glass-blur-md))',
          WebkitBackdropFilter: 'blur(var(--dc-glass-blur-md))',
          borderRadius: '18px',
          padding: 'var(--dc-space-3)',
          border: '1px solid var(--dc-border-default)',
          boxShadow: '0 4px 15px rgba(0,0,0,0.4)',
          display: 'flex', flexDirection: 'column',
        }}>
          <div style={{ fontSize: 'var(--dc-text-body)', fontWeight: 'var(--dc-weight-semibold)', marginBottom: 'var(--dc-space-3)' }}>
            Vault Actions
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--dc-space-2)' }}>
            <button className="dc-btn" onClick={() => createSnapshot('manual', 'Manual backup')}>
              + New Snapshot
            </button>
            <button className="dc-btn" onClick={() => handleExport(true)}>
              📤 Export All
            </button>
            <button className="dc-btn" onClick={() => setShowImport(true)}>
              📥 Import Backup
            </button>
            {showImport && (
              <>
                <input
                  type="file"
                  accept=".json"
                  ref={fileInputRef}
                  style={{ display: 'none' }}
                  onChange={(e) => {
                    const file = e.target.files[0];
                    if (file) handleImport(file);
                  }}
                />
                <button className="dc-btn" style={{ marginTop: '4px' }} onClick={() => fileInputRef.current?.click()}>
                  Select File
                </button>
              </>
            )}
          </div>

          <div style={{
            marginTop: 'auto', borderTop: '1px solid var(--dc-border-default)',
            paddingTop: 'var(--dc-space-3)', fontSize: 'var(--dc-text-caption)',
            color: 'var(--dc-text-secondary)',
          }}>
            <div>Backups: {backups.length}</div>
            <div>Last: {backups[0] ? new Date(backups[0].timestamp).toLocaleDateString() : 'N/A'}</div>
            <div style={{ marginTop: '4px', display: 'flex', alignItems: 'center', gap: '4px' }}>
              <span style={{
                width: '6px', height: '6px', borderRadius: '50%',
                backgroundColor: internalPasswordEnabled ? 'var(--dc-success)' : 'var(--dc-text-disabled)',
                boxShadow: internalPasswordEnabled ? '0 0 6px var(--dc-success-glow)' : 'none',
              }} />
              {internalPasswordEnabled ? 'Secured' : 'Unsecured'}
            </div>
          </div>
        </div>
      </div>

      {/* Keyframes */}
      <style>{`
        @keyframes highlightFade {
          0% { opacity: 1; }
          100% { opacity: 0; transform: scale(1.02); }
        }
        @keyframes spin {
          to { transform: rotate(360deg); }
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