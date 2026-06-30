// DevCloudDangerZone.jsx
// STAGE 12 REFINED: Ultra‑Polished High‑Security Human‑Error‑Proof Control System

import React, { useState, useEffect, useCallback, useRef, useReducer } from 'react';

const ACTIONS = {
  SET_STEP: 'SET_STEP',
  SET_PASSWORD: 'SET_PASSWORD',
  SET_CONFIRMATION_TEXT: 'SET_CONFIRMATION_TEXT',
  SET_OPTIONS: 'SET_OPTIONS',
  RESET: 'RESET',
  EXECUTING: 'EXECUTING',
  COMPLETE: 'COMPLETE',
  ERROR: 'ERROR',
  ADD_LOG: 'ADD_LOG',
};

const initialDangerState = {
  activeOperation: null,
  step: 0,
  password: '',
  confirmationText: '',
  options: { wipeBackups: false, revokeSessions: false, modulesToReset: [] },
  executing: false,
  error: null,
  auditLog: [],
};

function dangerReducer(state, action) {
  switch (action.type) {
    case ACTIONS.SET_STEP:
      return { ...state, step: action.payload, error: null, password: '', confirmationText: '' };
    case ACTIONS.SET_PASSWORD:
      return { ...state, password: action.payload };
    case ACTIONS.SET_CONFIRMATION_TEXT:
      return { ...state, confirmationText: action.payload };
    case ACTIONS.SET_OPTIONS:
      return { ...state, options: { ...state.options, ...action.payload } };
    case ACTIONS.RESET:
      return { ...initialDangerState, auditLog: state.auditLog };
    case ACTIONS.EXECUTING:
      return { ...state, executing: true, error: null, step: 4 };
    case ACTIONS.COMPLETE:
      return { ...state, executing: false, step: 5 };
    case ACTIONS.ERROR:
      return { ...state, executing: false, error: action.payload };
    case ACTIONS.ADD_LOG:
      return { ...state, auditLog: [...state.auditLog, action.payload].slice(-50) };
    default:
      return state;
  }
}

export default function DevCloudDangerZone({
  internalPasswordEnabled = false,
  verifyPassword = async () => false,
  onDeleteAccount = async () => {},
  onFullReset = async () => {},
  onPartialReset = async (modules) => {},
  onWipeBackups = async () => {},
  onResetSecurity = async () => {},
  availableModules = ['identity', 'security', 'privacy', 'devices', 'backup', 'notifications', 'appearance'],
}) {
  const [state, dispatch] = useReducer(dangerReducer, initialDangerState);
  const activeOperationRef = useRef(null);
  const [bgBlur, setBgBlur] = useState(false);

  // Load audit log from localStorage
  useEffect(() => {
    try {
      const saved = localStorage.getItem('devcloud_danger_audit');
      if (saved) {
        JSON.parse(saved).forEach(log => dispatch({ type: ACTIONS.ADD_LOG, payload: log }));
      }
    } catch {}
  }, []);

  // Persist audit log
  useEffect(() => {
    localStorage.setItem('devcloud_danger_audit', JSON.stringify(state.auditLog.slice(-20)));
  }, [state.auditLog]);

  const addAuditLog = useCallback((action, details = '') => {
    dispatch({ type: ACTIONS.ADD_LOG, payload: { id: `log_${Date.now()}`, action, timestamp: Date.now(), details } });
  }, []);

  const setActiveOperation = useCallback((op) => {
    activeOperationRef.current = op;
    dispatch({ type: ACTIONS.RESET });
    dispatch({ type: ACTIONS.SET_STEP, payload: 1 });
    setBgBlur(true);
  }, []);

  const cancelOperation = useCallback(() => {
    dispatch({ type: ACTIONS.RESET });
    setBgBlur(false);
  }, []);

  const handlePasswordStep = useCallback(async () => {
    if (internalPasswordEnabled) {
      dispatch({ type: ACTIONS.SET_STEP, payload: 2 });
    } else {
      dispatch({ type: ACTIONS.SET_STEP, payload: 3 });
    }
  }, [internalPasswordEnabled]);

  const executeOperation = useCallback(async (operation) => {
    dispatch({ type: ACTIONS.EXECUTING });
    addAuditLog(operation, 'Execution started');
    try {
      if (internalPasswordEnabled) {
        const verified = await verifyPassword();
        if (!verified) {
          dispatch({ type: ACTIONS.ERROR, payload: 'Password verification failed.' });
          addAuditLog(operation, 'Password verification failed');
          return;
        }
      }

      switch (operation) {
        case 'delete_account': await onDeleteAccount(); break;
        case 'full_reset': await onFullReset(); break;
        case 'partial_reset': await onPartialReset(state.options.modulesToReset); break;
        case 'wipe_backups': await onWipeBackups(); break;
        case 'reset_security': await onResetSecurity(); break;
        default: break;
      }

      dispatch({ type: ACTIONS.COMPLETE });
      addAuditLog(operation, 'Completed successfully');
      setBgBlur(false);
    } catch (err) {
      dispatch({ type: ACTIONS.ERROR, payload: err.message || 'Operation failed.' });
      addAuditLog(operation, `Failed: ${err.message}`);
    }
  }, [internalPasswordEnabled, verifyPassword, onDeleteAccount, onFullReset, onPartialReset, onWipeBackups, onResetSecurity, state.options.modulesToReset, addAuditLog]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--dc-section-gap)', position: 'relative' }}>
      {/* Background blur overlay when active operation */}
      {bgBlur && (
        <div style={{
          position: 'fixed', inset: 0, zIndex: 9998,
          backdropFilter: 'blur(6px)', background: 'rgba(0,0,0,0.4)',
          transition: 'opacity 0.3s', opacity: bgBlur ? 1 : 0,
          pointerEvents: 'none',
        }} />
      )}

      <h2 style={{ fontSize: 'var(--dc-text-section)', fontWeight: 'var(--dc-weight-semibold)', margin: 0, color: 'var(--dc-error)' }}>
        ⚠️ Danger Zone
      </h2>

      {/* Warning banner */}
      <div style={{
        background: 'rgba(239,68,68,0.06)',
        border: '1px solid rgba(239,68,68,0.25)',
        borderRadius: '16px',
        padding: 'var(--dc-space-4)',
        boxShadow: '0 0 20px rgba(239,68,68,0.08)',
        animation: 'dangerPulse 3s ease-in-out infinite',
        backdropFilter: 'blur(4px)',
      }}>
        <div style={{ fontWeight: 'var(--dc-weight-bold)', fontSize: 'var(--dc-text-body)', color: 'var(--dc-error)', marginBottom: 8 }}>
          HIGH‑RISK OPERATIONS CENTER
        </div>
        <div style={{ fontSize: 'var(--dc-text-caption)', color: 'var(--dc-text-secondary)', lineHeight: 1.5 }}>
          All actions here are <strong style={{ color: 'var(--dc-error)' }}>irreversible</strong> or have severe consequences.
          Multi‑step confirmation and verification are required before execution.
        </div>
      </div>

      {/* Operation cards (only shown when no operation in progress) */}
      {state.step === 0 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--dc-space-3)' }}>
          <DangerCard title="Delete Account" description="Permanently delete your DevCloud account, all data, workspaces, and backups." icon="🗑️" severity="critical" onClick={() => setActiveOperation('delete_account')} />
          <DangerCard title="Full System Reset" description="Reset your entire DevCloud environment to factory defaults." icon="🔄" severity="critical" onClick={() => setActiveOperation('full_reset')} />
          <DangerCard title="Partial System Reset" description="Selectively reset specific modules to their default state." icon="🔧" severity="high" onClick={() => setActiveOperation('partial_reset')} />
          <DangerCard title="Wipe All Backups" description="Delete all stored system backups and version history." icon="💾" severity="high" onClick={() => setActiveOperation('wipe_backups')} />
          <DangerCard title="Reset Security Settings" description="Reset all security configurations (2FA, trusted devices, internal password)." icon="🔐" severity="high" onClick={() => setActiveOperation('reset_security')} />
        </div>
      )}

      {/* Flow steps */}
      {state.step === 1 && <ConfirmationStep operation={activeOperationRef.current} onConfirm={handlePasswordStep} onCancel={cancelOperation} options={state.options} dispatch={dispatch} availableModules={availableModules} />}
      {state.step === 2 && <PasswordStep password={state.password} dispatch={dispatch} onVerify={() => dispatch({ type: ACTIONS.SET_STEP, payload: 3 })} onCancel={cancelOperation} />}
      {state.step === 3 && <FinalConfirmationStep operation={activeOperationRef.current} confirmationText={state.confirmationText} dispatch={dispatch} onExecute={() => executeOperation(activeOperationRef.current)} onCancel={cancelOperation} />}
      {state.step === 4 && <ExecutingStep operation={activeOperationRef.current} error={state.error} />}
      {state.step === 5 && <CompleteStep operation={activeOperationRef.current} onReset={cancelOperation} />}

      {/* Audit Log */}
      {state.auditLog.length > 0 && (
        <AuditLog auditLog={state.auditLog} />
      )}

      <style>{`
        @keyframes dangerPulse {
          0%, 100% { box-shadow: 0 0 20px rgba(239,68,68,0.08); }
          50% { box-shadow: 0 0 30px rgba(239,68,68,0.15); }
        }
        @keyframes spin { to { transform: rotate(360deg); } }
        @media (prefers-reduced-motion: reduce) {
          *, *::before, *::after { animation: none !important; transition: none !important; }
        }
      `}</style>
    </div>
  );
}

// ───── Danger Card (polished) ─────
function DangerCard({ title, description, icon, severity, onClick }) {
  const severityColors = { critical: 'var(--dc-error)', high: 'var(--dc-warning)', medium: 'var(--dc-accent)' };
  const color = severityColors[severity] || 'var(--dc-warning)';
  const [hovered, setHovered] = useState(false);

  return (
    <div
      onClick={onClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        background: 'var(--dc-bg-glass)',
        backdropFilter: 'blur(var(--dc-glass-blur-sm))',
        borderRadius: '16px',
        padding: 'var(--dc-space-4)',
        border: `1px solid ${hovered ? color : `${color}20`}`,
        cursor: 'pointer',
        display: 'flex',
        alignItems: 'center',
        gap: 'var(--dc-space-4)',
        transition: 'border-color 0.2s, box-shadow 0.2s, transform 0.15s, background 0.2s',
        boxShadow: severity === 'critical' ? `0 0 15px ${color}15` : 'none',
        background: hovered ? `rgba(239,68,68,0.06)` : 'var(--dc-bg-glass)',
        transform: hovered ? 'translateY(-1px)' : 'translateY(0)',
      }}
    >
      <div style={{
        width: 48, height: 48, borderRadius: 14,
        background: `${color}15`,
        border: `1px solid ${color}30`,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: 20, flexShrink: 0,
        transition: 'box-shadow 0.2s',
        boxShadow: hovered ? `0 0 12px ${color}30` : 'none',
      }}>
        {icon}
      </div>
      <div style={{ flex: 1 }}>
        <div style={{ fontWeight: 'var(--dc-weight-semibold)', fontSize: 'var(--dc-text-body)', marginBottom: 4, color: hovered ? color : 'var(--dc-text-primary)' }}>
          {title}
        </div>
        <div style={{ fontSize: 'var(--dc-text-caption)', color: 'var(--dc-text-secondary)', lineHeight: 1.4 }}>
          {description}
        </div>
      </div>
      <div style={{ color: hovered ? color : 'var(--dc-text-secondary)', fontSize: 18, transition: 'color 0.2s' }}>→</div>
    </div>
  );
}

// ───── Confirmation Step (polished) ─────
function ConfirmationStep({ operation, onConfirm, onCancel, options, dispatch, availableModules }) {
  const descriptions = {
    delete_account: 'You are about to permanently delete your DevCloud account. All data, workspaces, backups, and settings will be irreversibly destroyed.',
    full_reset: 'You are about to reset your entire DevCloud environment to factory defaults. All customizations, settings, and data will be lost.',
    partial_reset: 'Select the modules you wish to reset to their default state.',
    wipe_backups: 'All backup snapshots and version history will be permanently deleted. Recovery will be impossible.',
    reset_security: 'All security configurations (2FA, trusted devices, internal password) will be reset.',
  };

  return (
    <div style={{
      background: 'var(--dc-bg-glass)',
      backdropFilter: 'blur(var(--dc-glass-blur-lg))',
      borderRadius: '20px',
      padding: 'var(--dc-space-4)',
      border: '1px solid var(--dc-error)',
      boxShadow: '0 0 30px rgba(239,68,68,0.15)',
      animation: 'fadeInUp 0.3s ease',
    }}>
      <div style={{ fontSize: 'var(--dc-text-card-title)', fontWeight: 'var(--dc-weight-bold)', color: 'var(--dc-error)', marginBottom: 12 }}>
        ⚠️ Confirm Operation
      </div>
      <div style={{ fontSize: 'var(--dc-text-body)', color: 'var(--dc-text-secondary)', marginBottom: 20, lineHeight: 1.5 }}>
        {descriptions[operation]}
      </div>

      {operation === 'partial_reset' && (
        <div style={{ marginBottom: 20 }}>
          <div style={{ fontWeight: 'var(--dc-weight-medium)', marginBottom: 8, fontSize: 'var(--dc-text-body)' }}>Select modules to reset:</div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {availableModules.map(mod => (
              <label key={mod} style={{
                display: 'flex', alignItems: 'center', gap: 6,
                padding: '6px 12px', borderRadius: 8,
                background: options.modulesToReset.includes(mod) ? 'rgba(239,68,68,0.15)' : 'rgba(255,255,255,0.03)',
                border: `1px solid ${options.modulesToReset.includes(mod) ? 'var(--dc-error)' : 'var(--dc-border-default)'}`,
                cursor: 'pointer', fontSize: 'var(--dc-text-caption)',
                transition: 'all 0.2s',
              }}>
                <input
                  type="checkbox"
                  checked={options.modulesToReset.includes(mod)}
                  onChange={(e) => {
                    const updated = e.target.checked ? [...options.modulesToReset, mod] : options.modulesToReset.filter(m => m !== mod);
                    dispatch({ type: ACTIONS.SET_OPTIONS, payload: { modulesToReset: updated } });
                  }}
                  style={{ accentColor: 'var(--dc-error)', width: 16, height: 16 }}
                />
                {mod}
              </label>
            ))}
          </div>
        </div>
      )}

      <div style={{ display: 'flex', gap: 'var(--dc-space-3)', justifyContent: 'flex-end' }}>
        <button className="dc-btn" onClick={onCancel} style={{ background: 'transparent', border: '1px solid var(--dc-border-default)' }}>Cancel</button>
        <button
          className="dc-btn"
          style={{ background: 'var(--dc-error)', color: '#fff', border: 'none', fontWeight: 'var(--dc-weight-semibold)' }}
          onClick={onConfirm}
          disabled={operation === 'partial_reset' && options.modulesToReset.length === 0}
        >
          Continue
        </button>
      </div>
    </div>
  );
}

// ───── Password Step (polished) ─────
function PasswordStep({ password, dispatch, onVerify, onCancel }) {
  return (
    <div style={{
      background: 'var(--dc-bg-glass)',
      backdropFilter: 'blur(var(--dc-glass-blur-lg))',
      borderRadius: '20px',
      padding: 'var(--dc-space-4)',
      border: '1px solid var(--dc-warning)',
      boxShadow: '0 0 25px rgba(245,158,11,0.15)',
      animation: 'fadeInUp 0.3s ease',
    }}>
      <div style={{ fontSize: 'var(--dc-text-card-title)', fontWeight: 'var(--dc-weight-bold)', marginBottom: 12, color: 'var(--dc-warning)' }}>
        🔐 Identity Verification
      </div>
      <div style={{ fontSize: 'var(--dc-text-body)', color: 'var(--dc-text-secondary)', marginBottom: 20 }}>
        Enter your internal security password to proceed.
      </div>
      <input
        className="dc-input"
        type="password"
        placeholder="Security password"
        value={password}
        onChange={e => dispatch({ type: ACTIONS.SET_PASSWORD, payload: e.target.value })}
        style={{ marginBottom: 20, borderColor: password ? 'var(--dc-accent)' : 'var(--dc-border-default)' }}
      />
      <div style={{ display: 'flex', gap: 'var(--dc-space-3)', justifyContent: 'flex-end' }}>
        <button className="dc-btn" onClick={onCancel} style={{ background: 'transparent', border: '1px solid var(--dc-border-default)' }}>Cancel</button>
        <button
          className="dc-btn"
          style={{ background: password ? 'var(--dc-warning)' : 'rgba(245,158,11,0.2)', color: password ? '#000' : 'var(--dc-text-disabled)', border: 'none', fontWeight: 'var(--dc-weight-semibold)' }}
          onClick={onVerify}
          disabled={!password}
        >
          Verify & Continue
        </button>
      </div>
    </div>
  );
}

// ───── Final Confirmation Step (polished) ─────
function FinalConfirmationStep({ operation, confirmationText, dispatch, onExecute, onCancel }) {
  const requiredTexts = {
    delete_account: 'DELETE MY ACCOUNT PERMANENTLY',
    full_reset: 'RESET EVERYTHING',
    partial_reset: 'RESET SELECTED MODULES',
    wipe_backups: 'WIPE ALL BACKUPS',
    reset_security: 'RESET SECURITY',
  };
  const requiredText = requiredTexts[operation] || 'CONFIRM';
  const isMatch = confirmationText === requiredText;

  return (
    <div style={{
      background: 'var(--dc-bg-glass)',
      backdropFilter: 'blur(var(--dc-glass-blur-lg))',
      borderRadius: '20px',
      padding: 'var(--dc-space-4)',
      border: '2px solid var(--dc-error)',
      boxShadow: '0 0 40px rgba(239,68,68,0.25)',
      animation: 'fadeInUp 0.3s ease',
    }}>
      <div style={{ fontSize: 'var(--dc-text-card-title)', fontWeight: 'var(--dc-weight-bold)', color: 'var(--dc-error)', marginBottom: 16 }}>
        🚨 FINAL WARNING — IRREVERSIBLE ACTION
      </div>
      <div style={{ fontSize: 'var(--dc-text-body)', color: 'var(--dc-text-secondary)', marginBottom: 20, lineHeight: 1.5 }}>
        Type <strong style={{ color: 'var(--dc-error)', fontFamily: 'var(--dc-font-mono)', background: 'rgba(239,68,68,0.1)', padding: '2px 6px', borderRadius: '4px' }}>{requiredText}</strong> to confirm.
      </div>
      <input
        className="dc-input"
        type="text"
        placeholder={`Type: ${requiredText}`}
        value={confirmationText}
        onChange={e => dispatch({ type: ACTIONS.SET_CONFIRMATION_TEXT, payload: e.target.value })}
        style={{
          marginBottom: 20,
          borderColor: isMatch ? 'var(--dc-error)' : 'var(--dc-border-default)',
          boxShadow: isMatch ? '0 0 15px var(--dc-error-glow)' : 'none',
          transition: 'border-color 0.2s, box-shadow 0.2s',
        }}
      />
      <div style={{ display: 'flex', gap: 'var(--dc-space-3)', justifyContent: 'flex-end' }}>
        <button className="dc-btn" onClick={onCancel} style={{ background: 'transparent', border: '1px solid var(--dc-border-default)' }}>Cancel</button>
        <button
          className="dc-btn"
          style={{
            background: isMatch ? 'var(--dc-error)' : 'transparent',
            color: isMatch ? '#fff' : 'var(--dc-text-disabled)',
            border: `1px solid ${isMatch ? 'var(--dc-error)' : 'var(--dc-border-default)'}`,
            cursor: isMatch ? 'pointer' : 'not-allowed',
            fontWeight: 'var(--dc-weight-bold)',
            transition: 'all 0.2s',
          }}
          onClick={onExecute}
          disabled={!isMatch}
        >
          {operationLabels[operation] || 'Execute'}
        </button>
      </div>
    </div>
  );
}

const operationLabels = {
  delete_account: 'Delete Account',
  full_reset: 'Full Reset',
  partial_reset: 'Partial Reset',
  wipe_backups: 'Wipe Backups',
  reset_security: 'Reset Security',
};

// ───── Executing Step (polished) ─────
function ExecutingStep({ operation, error }) {
  const labels = {
    delete_account: 'Deleting account...',
    full_reset: 'Resetting system...',
    partial_reset: 'Resetting modules...',
    wipe_backups: 'Wiping backups...',
    reset_security: 'Resetting security...',
  };

  return (
    <div style={{
      background: 'var(--dc-bg-glass)',
      backdropFilter: 'blur(var(--dc-glass-blur-lg))',
      borderRadius: '20px',
      padding: 'var(--dc-space-4)',
      border: `1px solid ${error ? 'var(--dc-error)' : 'var(--dc-border-default)'}`,
      boxShadow: error ? '0 0 20px var(--dc-error-glow)' : 'none',
      textAlign: 'center',
      animation: 'fadeInUp 0.3s ease',
    }}>
      {!error ? (
        <>
          <div style={{
            width: 48, height: 48, margin: '0 auto 20px',
            border: '3px solid rgba(239,68,68,0.2)', borderTopColor: 'var(--dc-error)',
            borderRadius: '50%', animation: 'spin 0.8s linear infinite',
          }} />
          <div style={{ fontSize: 'var(--dc-text-body)', fontWeight: 'var(--dc-weight-semibold)', color: 'var(--dc-error)', marginBottom: 8 }}>
            {labels[operation] || 'Executing...'}
          </div>
          <div style={{ fontSize: 'var(--dc-text-caption)', color: 'var(--dc-text-secondary)' }}>
            Please wait, this may take a few moments.
          </div>
        </>
      ) : (
        <>
          <div style={{ fontSize: 32, marginBottom: 12 }}>❌</div>
          <div style={{ fontSize: 'var(--dc-text-card-title)', fontWeight: 'var(--dc-weight-semibold)', color: 'var(--dc-error)', marginBottom: 8 }}>
            Operation Failed
          </div>
          <div style={{ fontSize: 'var(--dc-text-body)', color: 'var(--dc-text-secondary)' }}>
            {error}
          </div>
        </>
      )}
    </div>
  );
}

// ───── Complete Step (polished) ─────
function CompleteStep({ operation, onReset }) {
  const labels = {
    delete_account: 'Account deleted successfully.',
    full_reset: 'System reset completed.',
    partial_reset: 'Selected modules reset completed.',
    wipe_backups: 'All backups wiped successfully.',
    reset_security: 'Security settings reset completed.',
  };

  return (
    <div style={{
      background: 'var(--dc-bg-glass)',
      backdropFilter: 'blur(var(--dc-glass-blur-lg))',
      borderRadius: '20px',
      padding: 'var(--dc-space-4)',
      border: '1px solid var(--dc-success)',
      boxShadow: '0 0 25px var(--dc-success-glow)',
      textAlign: 'center',
      animation: 'fadeInUp 0.3s ease',
    }}>
      <div style={{ fontSize: 40, marginBottom: 16, color: 'var(--dc-success)' }}>✓</div>
      <div style={{ fontSize: 'var(--dc-text-card-title)', fontWeight: 'var(--dc-weight-semibold)', color: 'var(--dc-success)', marginBottom: 8 }}>
        Operation Complete
      </div>
      <div style={{ fontSize: 'var(--dc-text-body)', color: 'var(--dc-text-secondary)', marginBottom: 20 }}>
        {labels[operation] || 'Operation completed.'}
      </div>
      <button className="dc-btn" onClick={onReset} style={{ background: 'var(--dc-success)', color: '#fff', border: 'none', fontWeight: 'var(--dc-weight-semibold)' }}>
        Return to Danger Zone
      </button>
    </div>
  );
}

// ───── Audit Log (polished) ─────
function AuditLog({ auditLog }) {
  return (
    <div style={{
      background: 'var(--dc-bg-glass)',
      backdropFilter: 'blur(var(--dc-glass-blur-md))',
      borderRadius: '16px',
      padding: 'var(--dc-space-4)',
      border: '1px solid var(--dc-border-default)',
      marginTop: 'var(--dc-space-4)',
    }}>
      <div style={{ fontSize: 'var(--dc-text-card-title)', fontWeight: 'var(--dc-weight-semibold)', marginBottom: 12 }}>
        📋 Audit Log
      </div>
      <div style={{ maxHeight: '200px', overflowY: 'auto', paddingRight: '4px' }}>
        {auditLog.slice().reverse().map((log, idx) => (
          <div key={log.id} style={{
            display: 'flex', alignItems: 'center', gap: 'var(--dc-space-2)',
            fontSize: 'var(--dc-text-caption)', color: 'var(--dc-text-secondary)',
            padding: '6px 0', borderBottom: idx !== auditLog.length - 1 ? '1px solid rgba(255,255,255,0.04)' : 'none',
          }}>
            <span style={{ color: 'var(--dc-accent)', fontFamily: 'var(--dc-font-mono)', fontSize: '10px', minWidth: '70px' }}>
              {new Date(log.timestamp).toLocaleTimeString()}
            </span>
            <span style={{ fontWeight: 'var(--dc-weight-medium)', flex: 1 }}>{log.action}</span>
            <span style={{ color: 'var(--dc-text-disabled)', fontSize: '10px', textAlign: 'right' }}>{log.details}</span>
          </div>
        ))}
        {auditLog.length === 0 && (
          <div style={{ textAlign: 'center', color: 'var(--dc-text-secondary)', padding: 'var(--dc-space-3)' }}>
            No recorded actions
          </div>
        )}
      </div>
    </div>
  );
}