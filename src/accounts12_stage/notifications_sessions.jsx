// DevCloudNotificationsSessions.jsx
// STAGE 11 REFINED: Ultra-Polished Real-Time Security & Activity Control Center

import React, { useReducer, useEffect, useCallback, useRef, useState, memo } from 'react';

// ───── Reducer Actions ─────
const ACTIONS = {
  ADD_NOTIFICATION: 'ADD_NOTIFICATION',
  REMOVE_NOTIFICATION: 'REMOVE_NOTIFICATION',
  MARK_ALL_READ: 'MARK_ALL_READ',
  CLEAR_NOTIFICATIONS: 'CLEAR_NOTIFICATIONS',
  SET_SESSIONS: 'SET_SESSIONS',
  TERMINATE_SESSION: 'TERMINATE_SESSION',
  TERMINATE_OTHER_SESSIONS: 'TERMINATE_OTHER_SESSIONS',
  TRUST_DEVICE: 'TRUST_DEVICE',
  ACKNOWLEDGE_ALERT: 'ACKNOWLEDGE_ALERT',
  SET_ALERTS: 'SET_ALERTS',
};

const initialState = {
  notifications: [],
  sessions: [],
  alerts: [],
};

const priorityWeight = (p) => {
  switch (p) {
    case 'critical': return 4;
    case 'high': return 3;
    case 'medium': return 2;
    case 'low': return 1;
    default: return 1;
  }
};

function reducer(state, action) {
  switch (action.type) {
    case ACTIONS.ADD_NOTIFICATION: {
      if (state.notifications.some(n => n.id === action.payload.id)) return state;
      const updated = [action.payload, ...state.notifications]
        .sort((a, b) => b.timestamp - a.timestamp)
        .sort((a, b) => priorityWeight(b.priority) - priorityWeight(a.priority));
      return { ...state, notifications: updated.slice(0, 50) };
    }
    case ACTIONS.REMOVE_NOTIFICATION:
      return { ...state, notifications: state.notifications.filter(n => n.id !== action.payload) };
    case ACTIONS.MARK_ALL_READ:
      return { ...state, notifications: state.notifications.map(n => ({ ...n, read: true })) };
    case ACTIONS.CLEAR_NOTIFICATIONS:
      return { ...state, notifications: [] };
    case ACTIONS.SET_SESSIONS:
      return { ...state, sessions: action.payload };
    case ACTIONS.TERMINATE_SESSION:
      return { ...state, sessions: state.sessions.filter(s => s.id !== action.payload) };
    case ACTIONS.TERMINATE_OTHER_SESSIONS:
      return { ...state, sessions: state.sessions.filter(s => s.id === action.payload) };
    case ACTIONS.TRUST_DEVICE:
      return {
        ...state,
        sessions: state.sessions.map(s => s.id === action.payload ? { ...s, trusted: true } : s),
      };
    case ACTIONS.ACKNOWLEDGE_ALERT:
      return { ...state, alerts: state.alerts.filter(a => a.id !== action.payload) };
    case ACTIONS.SET_ALERTS:
      return { ...state, alerts: action.payload };
    default:
      return state;
  }
}

const genId = () => `notif_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

// ───── Context ─────
const NotificationSessionContext = React.createContext();

export default function DevCloudNotificationsSessions({
  internalPasswordEnabled = false,
  verifyPassword = async () => false,
}) {
  const saved = useRef(() => {
    try {
      const raw = localStorage.getItem('devcloud_notifications_sessions');
      return raw ? JSON.parse(raw) : null;
    } catch { return null; }
  }).current;

  const [state, dispatch] = useReducer(reducer, saved || initialState);
  const [activeTab, setActiveTab] = useState('notifications');

  // Persist
  useEffect(() => {
    const toPersist = { notifications: state.notifications.slice(0, 20), sessions: state.sessions, alerts: state.alerts };
    localStorage.setItem('devcloud_notifications_sessions', JSON.stringify(toPersist));
  }, [state]);

  // Mock initial data
  useEffect(() => {
    if (state.sessions.length === 0) {
      const mockSessions = [
        { id: 'session_1', device: 'MacBook Pro', browser: 'Chrome 125', platform: 'macOS', loginTime: Date.now() - 86400000, lastActive: Date.now() - 120000, location: 'San Francisco, US', trusted: true, current: true },
        { id: 'session_2', device: 'iPhone 15', browser: 'Safari Mobile', platform: 'iOS 17', loginTime: Date.now() - 3600000, lastActive: Date.now() - 600000, location: 'New York, US', trusted: true, current: false },
        { id: 'session_3', device: 'Unknown Device', browser: 'Firefox', platform: 'Windows', loginTime: Date.now() - 1800000, lastActive: Date.now() - 300000, location: 'Moscow, RU', trusted: false, current: false },
      ];
      dispatch({ type: ACTIONS.SET_SESSIONS, payload: mockSessions });
    }
    if (state.alerts.length === 0) {
      dispatch({ type: ACTIONS.SET_ALERTS, payload: [{ id: 'alert_1', message: 'New login detected from Moscow, RU', timestamp: Date.now() - 1800000, acknowledged: false }] });
    }
  }, []);

  // ───── Actions ─────
  const addNotification = useCallback(({ type, message, priority = 'medium' }) => {
    dispatch({ type: ACTIONS.ADD_NOTIFICATION, payload: { id: genId(), type, message, priority, timestamp: Date.now(), read: false } });
  }, []);

  const removeNotification = useCallback((id) => dispatch({ type: ACTIONS.REMOVE_NOTIFICATION, payload: id }), []);
  const markAllRead = useCallback(() => dispatch({ type: ACTIONS.MARK_ALL_READ }), []);
  const clearNotifications = useCallback(() => dispatch({ type: ACTIONS.CLEAR_NOTIFICATIONS }), []);

  const terminateSession = useCallback(async (sessionId) => {
    if (internalPasswordEnabled && !(await verifyPassword())) return;
    dispatch({ type: ACTIONS.TERMINATE_SESSION, payload: sessionId });
    addNotification({ type: 'info', message: 'Session terminated.', priority: 'medium' });
  }, [internalPasswordEnabled, verifyPassword, addNotification]);

  const terminateOtherSessions = useCallback(async (currentSessionId) => {
    if (internalPasswordEnabled && !(await verifyPassword())) return;
    dispatch({ type: ACTIONS.TERMINATE_OTHER_SESSIONS, payload: currentSessionId });
    addNotification({ type: 'info', message: 'All other sessions terminated.', priority: 'high' });
  }, [internalPasswordEnabled, verifyPassword, addNotification]);

  const trustDevice = useCallback(async (sessionId) => {
    if (internalPasswordEnabled && !(await verifyPassword())) return;
    dispatch({ type: ACTIONS.TRUST_DEVICE, payload: sessionId });
  }, [internalPasswordEnabled, verifyPassword]);

  const acknowledgeAlert = useCallback((id) => dispatch({ type: ACTIONS.ACKNOWLEDGE_ALERT, payload: id }), []);

  return (
    <NotificationSessionContext.Provider value={{ state, addNotification, removeNotification, markAllRead, clearNotifications, terminateSession, terminateOtherSessions, trustDevice, acknowledgeAlert }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--dc-section-gap)' }}>
        <h2 style={{ fontSize: 'var(--dc-text-section)', fontWeight: 'var(--dc-weight-semibold)', margin: 0 }}>
          🔔 Notifications & Sessions
        </h2>

        <div style={{ display: 'flex', gap: 'var(--dc-space-2)' }}>
          {['notifications', 'sessions', 'alerts'].map(tab => (
            <button
              key={tab}
              className={`dc-btn ${activeTab === tab ? 'primary' : ''}`}
              onClick={() => setActiveTab(tab)}
              style={{ textTransform: 'capitalize' }}
            >
              {tab === 'notifications' ? 'Notifications' : tab === 'sessions' ? 'Active Sessions' : 'Security Alerts'}
              {tab === 'notifications' && state.notifications.some(n => !n.read) && (
                <span style={{ marginLeft: 8, background: 'var(--dc-error)', borderRadius: '10px', padding: '0 6px', fontSize: 10, color: '#fff' }}>
                  {state.notifications.filter(n => !n.read).length}
                </span>
              )}
            </button>
          ))}
        </div>

        {activeTab === 'notifications' && (
          <NotificationsPanel state={state} markAllRead={markAllRead} clearNotifications={clearNotifications} removeNotification={removeNotification} />
        )}
        {activeTab === 'sessions' && (
          <SessionsPanel sessions={state.sessions} terminateSession={terminateSession} terminateOtherSessions={terminateOtherSessions} trustDevice={trustDevice} />
        )}
        {activeTab === 'alerts' && (
          <AlertsPanel alerts={state.alerts} acknowledgeAlert={acknowledgeAlert} />
        )}

        {/* Demo buttons */}
        <div style={{ display: 'flex', gap: 'var(--dc-space-2)', marginTop: 'var(--dc-space-4)' }}>
          <button className="dc-btn" onClick={() => addNotification({ type: 'success', message: 'Backup completed successfully', priority: 'low' })}>+ Success</button>
          <button className="dc-btn" onClick={() => addNotification({ type: 'error', message: 'Failed to sync settings', priority: 'high' })}>+ Error</button>
          <button className="dc-btn" onClick={() => addNotification({ type: 'warning', message: 'Unusual login attempt blocked', priority: 'critical' })}>+ Critical</button>
        </div>
      </div>
    </NotificationSessionContext.Provider>
  );
}

// ───── Notifications Panel ─────
const NotificationsPanel = memo(({ state, markAllRead, clearNotifications, removeNotification }) => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--dc-space-3)' }}>
    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 'var(--dc-space-2)' }}>
      <button className="dc-btn" onClick={markAllRead}>Mark All Read</button>
      <button className="dc-btn" onClick={clearNotifications}>Clear All</button>
    </div>
    <div style={{ maxHeight: '420px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '6px', paddingRight: '4px' }}>
      {state.notifications.length === 0 ? (
        <div style={{ textAlign: 'center', color: 'var(--dc-text-secondary)', padding: 'var(--dc-space-4)' }}>No notifications</div>
      ) : (
        state.notifications.map(notif => <NotificationItem key={notif.id} notification={notif} onDismiss={removeNotification} />)
      )}
    </div>
  </div>
));

// ───── Notification Item ─────
const NotificationItem = memo(({ notification, onDismiss }) => {
  const [exiting, setExiting] = useState(false);

  const handleDismiss = useCallback(() => {
    setExiting(true);
    const timer = setTimeout(() => onDismiss(notification.id), 300);
    return () => clearTimeout(timer);
  }, [notification.id, onDismiss]);

  const typeColorMap = {
    success: 'var(--dc-success)',
    error: 'var(--dc-error)',
    warning: 'var(--dc-warning)',
    info: 'var(--dc-accent)',
    security: 'var(--dc-error)',
  };
  const color = typeColorMap[notification.type] || 'var(--dc-accent)';
  const isCritical = notification.priority === 'critical';

  return (
    <div
      style={{
        background: 'var(--dc-bg-glass)',
        backdropFilter: 'blur(var(--dc-glass-blur-sm))',
        borderRadius: '12px',
        padding: 'var(--dc-space-3) var(--dc-space-4)',
        border: `1px solid ${notification.read ? 'var(--dc-border-default)' : color}`,
        boxShadow: isCritical ? `0 0 10px ${color}` : 'none',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        opacity: exiting ? 0 : 1,
        transform: exiting ? 'translateX(16px)' : 'translateX(0)',
        transition: 'opacity 0.25s, transform 0.25s cubic-bezier(0.4, 0, 0.2, 1)',
        cursor: 'pointer',
        willChange: 'transform, opacity',
      }}
      onClick={handleDismiss}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--dc-space-2)', flex: 1 }}>
        <span style={{
          width: 8, height: 8, borderRadius: '50%', backgroundColor: color,
          boxShadow: `0 0 6px ${color}`,
          flexShrink: 0,
        }} />
        <div>
          <div style={{ fontSize: 'var(--dc-text-body)', fontWeight: isCritical ? 'var(--dc-weight-semibold)' : 'var(--dc-weight-medium)', lineHeight: 1.3 }}>
            {notification.message}
          </div>
          <div style={{ fontSize: 'var(--dc-text-caption)', color: 'var(--dc-text-secondary)', marginTop: 2 }}>
            {new Date(notification.timestamp).toLocaleTimeString()} · {notification.priority} priority
          </div>
        </div>
      </div>
      <button
        onClick={(e) => { e.stopPropagation(); handleDismiss(); }}
        style={{
          background: 'none', border: 'none', color: 'var(--dc-text-secondary)', cursor: 'pointer',
          padding: '4px 6px', borderRadius: '6px', transition: 'color 0.2s',
          fontSize: '14px', lineHeight: 1,
        }}
        aria-label="Dismiss notification"
      >
        ✕
      </button>
    </div>
  );
});

// ───── Sessions Panel ─────
const SessionsPanel = memo(({ sessions, terminateSession, terminateOtherSessions, trustDevice }) => {
  const currentSession = sessions.find(s => s.current);
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--dc-space-3)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 'var(--dc-space-2)' }}>
        <span style={{ fontSize: 'var(--dc-text-body)', color: 'var(--dc-text-secondary)' }}>
          {sessions.length} active session{sessions.length !== 1 ? 's' : ''}
        </span>
        {currentSession && (
          <button className="dc-btn" onClick={() => terminateOtherSessions(currentSession.id)}>
            Terminate All Other Sessions
          </button>
        )}
      </div>
      {sessions.map(session => (
        <SessionCard key={session.id} session={session} onTerminate={terminateSession} onTrust={trustDevice} />
      ))}
    </div>
  );
});

// ───── Session Card ─────
const SessionCard = memo(({ session, onTerminate, onTrust }) => (
  <div style={{
    background: 'var(--dc-bg-glass)', backdropFilter: 'blur(var(--dc-glass-blur-sm))',
    borderRadius: '14px', padding: 'var(--dc-space-4)', border: '1px solid var(--dc-border-default)',
    display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center',
    gap: 'var(--dc-space-3)', transition: 'border-color 0.2s, box-shadow 0.2s',
  }}>
    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--dc-space-3)', flex: 1, minWidth: '200px' }}>
      <span style={{
        width: 10, height: 10, borderRadius: '50%',
        backgroundColor: session.trusted ? 'var(--dc-success)' : 'var(--dc-warning)',
        boxShadow: `0 0 8px ${session.trusted ? 'var(--dc-success-glow)' : 'var(--dc-warning-glow)'}`,
        flexShrink: 0,
      }} />
      <div>
        <div style={{ fontWeight: 'var(--dc-weight-semibold)', fontSize: 'var(--dc-text-body)', display: 'flex', alignItems: 'center', gap: '8px' }}>
          {session.device}
          {session.current && <span style={{ fontSize: '10px', color: 'var(--dc-success)', background: 'rgba(16,185,129,0.1)', padding: '2px 6px', borderRadius: '10px', fontWeight: 'var(--dc-weight-medium)' }}>Current</span>}
        </div>
        <div style={{ fontSize: 'var(--dc-text-caption)', color: 'var(--dc-text-secondary)', marginTop: '2px' }}>
          {session.browser} on {session.platform}
        </div>
        <div style={{ fontSize: 'var(--dc-text-caption)', color: 'var(--dc-text-secondary)' }}>
          {session.location} · Last active {new Date(session.lastActive).toLocaleTimeString()}
        </div>
      </div>
    </div>
    <div style={{ display: 'flex', gap: 'var(--dc-space-2)', alignItems: 'center', flexWrap: 'wrap' }}>
      {!session.current && (
        <>
          {!session.trusted && (
            <button className="dc-btn" style={{ padding: '6px 12px', fontSize: 'var(--dc-text-caption)' }} onClick={() => onTrust(session.id)}>
              Trust
            </button>
          )}
          <button className="dc-btn" style={{ padding: '6px 12px', fontSize: 'var(--dc-text-caption)', color: 'var(--dc-error)', borderColor: 'var(--dc-error)' }} onClick={() => onTerminate(session.id)}>
            Terminate
          </button>
        </>
      )}
      {session.current && (
        <span style={{ fontSize: 'var(--dc-text-caption)', color: 'var(--dc-success)', fontWeight: 'var(--dc-weight-semibold)' }}>
          Active Session
        </span>
      )}
    </div>
  </div>
));

// ───── Alerts Panel ─────
const AlertsPanel = memo(({ alerts, acknowledgeAlert }) => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--dc-space-3)' }}>
    {alerts.length === 0 ? (
      <div style={{ textAlign: 'center', color: 'var(--dc-text-secondary)', padding: 'var(--dc-space-4)' }}>No active security alerts</div>
    ) : (
      alerts.map(alert => (
        <div key={alert.id} style={{
          background: 'var(--dc-bg-glass)', backdropFilter: 'blur(var(--dc-glass-blur-md))',
          borderRadius: '14px', padding: 'var(--dc-space-3) var(--dc-space-4)',
          border: '1px solid var(--dc-error)', boxShadow: '0 0 15px var(--dc-error-glow)',
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
          gap: 'var(--dc-space-3)',
        }}>
          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: 'var(--dc-weight-semibold)', fontSize: 'var(--dc-text-body)' }}>{alert.message}</div>
            <div style={{ fontSize: 'var(--dc-text-caption)', color: 'var(--dc-text-secondary)' }}>
              {new Date(alert.timestamp).toLocaleString()}
            </div>
          </div>
          <button className="dc-btn" onClick={() => acknowledgeAlert(alert.id)}>Acknowledge</button>
        </div>
      ))
    )}
  </div>
));