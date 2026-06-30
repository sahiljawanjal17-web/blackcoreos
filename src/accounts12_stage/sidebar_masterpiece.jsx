// DevCloudSidebar.jsx
// STAGE 2 REFINED: Polished Futuristic Sidebar Masterpiece

import React, { useState, useEffect, useRef } from 'react';

export default function DevCloudSidebar({
  activeItem = 'overview',
  onItemClick,
  mobileOpen,
  onMobileClose,
}) {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [internalMobileOpen, setInternalMobileOpen] = useState(false);
  const sidebarRef = useRef(null);

  const isMobileOpen = mobileOpen !== undefined ? mobileOpen : internalMobileOpen;
  const toggleMobile = () => {
    if (onMobileClose) onMobileClose();
    else setInternalMobileOpen(!isMobileOpen);
  };

  const navigationGroups = [
    {
      id: 'core',
      label: 'CORE',
      items: [
        { key: 'overview', label: 'Overview', icon: 'dashboard' },
        { key: 'identity', label: 'Identity Core', icon: 'user' },
        { key: 'security', label: 'Security Center', icon: 'lock' },
      ],
    },
    {
      id: 'systems',
      label: 'SYSTEMS',
      items: [
        { key: 'devices', label: 'Device Intelligence', icon: 'device' },
        { key: 'backup', label: 'Backup Vault', icon: 'cloud' },
        { key: 'notifications', label: 'Notifications', icon: 'bell' },
      ],
    },
    {
      id: 'personalization',
      label: 'PERSONALIZATION',
      items: [
        { key: 'appearance', label: 'Appearance Engine', icon: 'palette' },
        { key: 'privacy', label: 'Privacy Matrix', icon: 'shield' },
      ],
    },
    {
      id: 'advanced',
      label: 'ADVANCED',
      items: [
        { key: 'sessions', label: 'Active Sessions', icon: 'clock' },
        { key: 'danger', label: 'Danger Zone', icon: 'trash' },
      ],
    },
  ];

  useEffect(() => {
    const handleResize = () => {
      setIsCollapsed(window.innerWidth < 1024);
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const handleItemClick = (key) => {
    onItemClick?.(key);
    if (isMobileOpen) toggleMobile();
  };

  return (
    <>
      {/* Mobile overlay with cinematic blur transition */}
      {isMobileOpen && (
        <div
          className="dc-sidebar-overlay"
          onClick={toggleMobile}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.65)',
            backdropFilter: 'blur(8px)',
            WebkitBackdropFilter: 'blur(8px)',
            zIndex: 90,
            transition: 'opacity 0.35s',
          }}
        />
      )}

      {/* Mobile toggle button */}
      <button
        className="dc-mobile-toggle"
        onClick={toggleMobile}
        aria-label="Toggle navigation"
        style={{
          position: 'fixed',
          top: 'var(--dc-space-4)',
          left: 'var(--dc-space-4)',
          zIndex: 100,
          background: 'var(--dc-bg-glass)',
          backdropFilter: 'blur(var(--dc-glass-blur-md))',
          WebkitBackdropFilter: 'blur(var(--dc-glass-blur-md))',
          border: '1px solid var(--dc-border-default)',
          borderRadius: '10px',
          padding: 'var(--dc-space-3)',
          color: 'var(--dc-text-primary)',
          cursor: 'pointer',
          display: 'none',
        }}
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <line x1="3" y1="12" x2="21" y2="12" />
          <line x1="3" y1="6" x2="21" y2="6" />
          <line x1="3" y1="18" x2="21" y2="18" />
        </svg>
      </button>

      {/* Sidebar */}
      <aside
        ref={sidebarRef}
        className={`dc-sidebar ${isCollapsed ? 'collapsed' : ''} ${isMobileOpen ? 'mobile-open' : ''}`}
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          height: '100vh',
          width: 'var(--dc-sidebar-width)',
          zIndex: 95,
          transition: 'transform 0.45s cubic-bezier(0.16, 1, 0.3, 1), width 0.3s cubic-bezier(0.16, 1, 0.3, 1)',
          transform: isMobileOpen
            ? 'translateX(0)'
            : isCollapsed
            ? 'translateX(-100%)'
            : 'translateX(0)',
          background: 'var(--dc-bg-glass)',
          backdropFilter: 'blur(var(--dc-glass-blur-lg)) saturate(var(--dc-glass-saturation))',
          WebkitBackdropFilter: 'blur(var(--dc-glass-blur-lg)) saturate(var(--dc-glass-saturation))',
          borderRight: '1px solid var(--dc-border-default)',
          display: 'flex',
          flexDirection: 'column',
          overflowY: 'auto',
          overflowX: 'hidden',
          boxShadow: '8px 0 30px rgba(0,0,0,0.4), 2px 0 10px rgba(0,0,0,0.3)',
          willChange: 'transform',
        }}
      >
        {/* Header */}
        <div
          style={{
            padding: 'var(--dc-space-5) var(--dc-space-4) var(--dc-space-3)',
            borderBottom: '1px solid var(--dc-border-default)',
            textAlign: 'left',
          }}
        >
          <div
            style={{
              fontSize: 'var(--dc-text-hero)',
              fontWeight: 'var(--dc-weight-bold)',
              color: 'var(--dc-accent)',
              letterSpacing: '-0.02em',
            }}
          >
            DEVCLOUD
          </div>
          <div
            style={{
              fontSize: 'var(--dc-text-caption)',
              color: 'var(--dc-text-secondary)',
              letterSpacing: '0.1em',
              marginTop: '2px',
            }}
          >
            ACCOUNTS OS
          </div>
        </div>

        {/* Navigation */}
        <nav style={{ flex: 1, padding: 'var(--dc-space-3) 0' }}>
          {navigationGroups.map((group) => (
            <div key={group.id} style={{ marginBottom: 'var(--dc-space-3)' }}>
              <div
                style={{
                  padding: 'var(--dc-space-2) var(--dc-space-4)',
                  fontSize: 'var(--dc-text-caption)',
                  color: 'var(--dc-text-disabled)',
                  letterSpacing: '0.1em',
                  fontWeight: 'var(--dc-weight-medium)',
                }}
              >
                {group.label}
              </div>
              {group.items.map((item) => {
                const isActive = activeItem === item.key;
                return (
                  <button
                    key={item.key}
                    onClick={() => handleItemClick(item.key)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 'var(--dc-space-3)',
                      width: '100%',
                      padding: 'var(--dc-space-3) var(--dc-space-4)',
                      margin: '2px var(--dc-space-2)',
                      borderRadius: '10px',
                      background: isActive
                        ? 'var(--dc-accent-soft)'
                        : 'transparent',
                      border: isActive
                        ? '1px solid var(--dc-accent)'
                        : '1px solid transparent',
                      color: isActive
                        ? 'var(--dc-text-accent)'
                        : 'var(--dc-text-secondary)',
                      cursor: 'pointer',
                      fontSize: 'var(--dc-text-body)',
                      fontWeight: isActive
                        ? 'var(--dc-weight-semibold)'
                        : 'var(--dc-weight-regular)',
                      textAlign: 'left',
                      position: 'relative',
                      overflow: 'hidden',
                      transition:
                        'background 0.2s var(--dc-ease-smooth), border-color 0.2s, color 0.2s, transform 0.2s var(--dc-ease-spring)',
                      transform: 'translateX(0)',
                      willChange: 'transform',
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.transform = 'translateX(5px)';
                      e.currentTarget.style.background = 'rgba(0,240,255,0.07)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.transform = 'translateX(0)';
                      e.currentTarget.style.background = isActive
                        ? 'var(--dc-accent-soft)'
                        : 'transparent';
                    }}
                  >
                    {/* Active indicator beam */}
                    {isActive && (
                      <span
                        style={{
                          position: 'absolute',
                          left: 0,
                          top: '50%',
                          transform: 'translateY(-50%)',
                          width: '3px',
                          height: '22px',
                          background: 'var(--dc-accent)',
                          borderRadius: '0 3px 3px 0',
                          boxShadow: '0 0 12px var(--dc-accent-glow)',
                          animation: 'beamPulse 2.5s ease-in-out infinite',
                        }}
                      />
                    )}
                    {/* Icon */}
                    <span
                      className="dc-icon-box"
                      style={{
                        backgroundColor: isActive
                          ? 'rgba(0, 240, 255, 0.12)'
                          : 'rgba(255,255,255,0.04)',
                        borderColor: isActive
                          ? 'var(--dc-accent)'
                          : 'var(--dc-border-default)',
                        transition:
                          'background 0.2s, border-color 0.2s, box-shadow 0.2s',
                      }}
                    >
                      <SidebarIcon
                        name={item.icon}
                        active={isActive}
                      />
                    </span>
                    {/* Label */}
                    {!isCollapsed && (
                      <span
                        style={{
                          flex: 1,
                          whiteSpace: 'nowrap',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                        }}
                      >
                        {item.label}
                      </span>
                    )}
                    {/* Active highlight glow on the right side */}
                    {isActive && (
                      <span
                        style={{
                          position: 'absolute',
                          right: '6px',
                          top: '50%',
                          transform: 'translateY(-50%)',
                          width: '6px',
                          height: '6px',
                          borderRadius: '50%',
                          backgroundColor: 'var(--dc-accent)',
                          boxShadow: '0 0 8px var(--dc-accent-glow)',
                          animation: 'dotPulse 2s infinite',
                        }}
                      />
                    )}
                  </button>
                );
              })}
            </div>
          ))}
        </nav>

        {/* Footer status indicator */}
        <div
          style={{
            padding: 'var(--dc-space-4)',
            borderTop: '1px solid var(--dc-border-default)',
            display: 'flex',
            alignItems: 'center',
            gap: 'var(--dc-space-2)',
            color: 'var(--dc-text-secondary)',
            fontSize: 'var(--dc-text-caption)',
          }}
        >
          <span
            style={{
              display: 'inline-block',
              width: 8,
              height: 8,
              borderRadius: '50%',
              backgroundColor: 'var(--dc-success)',
              boxShadow: '0 0 6px var(--dc-success-glow)',
              animation: 'statusPulse 2s ease-in-out infinite',
            }}
          />
          System Online
        </div>
      </aside>

      {/* Animations */}
      <style>{`
        @keyframes beamPulse {
          0%, 100% { opacity: 0.7; }
          50% { opacity: 1; }
        }
        @keyframes dotPulse {
          0%, 100% { transform: translateY(-50%) scale(1); opacity: 0.9; }
          50% { transform: translateY(-50%) scale(1.6); opacity: 1; }
        }
        @keyframes statusPulse {
          0%, 100% { box-shadow: 0 0 6px var(--dc-success-glow); }
          50% { box-shadow: 0 0 12px var(--dc-success-glow); }
        }
        @media (max-width: 768px) {
          .dc-mobile-toggle { display: flex !important; }
        }
      `}</style>
    </>
  );
}

// ==================== Icon ====================
function SidebarIcon({ name, active }) {
  const size = 18;
  const strokeWidth = 1.8;
  const color = active ? 'var(--dc-accent)' : 'var(--dc-text-secondary)';
  const glow = active ? '0 0 8px var(--dc-accent-glow)' : 'none';

  const icons = {
    dashboard: (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={strokeWidth} style={{ filter: `drop-shadow(${glow})` }}>
        <rect x="3" y="3" width="7" height="7" rx="1" />
        <rect x="14" y="3" width="7" height="7" rx="1" />
        <rect x="3" y="14" width="7" height="7" rx="1" />
        <rect x="14" y="14" width="7" height="7" rx="1" />
      </svg>
    ),
    user: (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={strokeWidth} style={{ filter: `drop-shadow(${glow})` }}>
        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
        <circle cx="12" cy="7" r="4" />
      </svg>
    ),
    lock: (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={strokeWidth} style={{ filter: `drop-shadow(${glow})` }}>
        <rect x="3" y="11" width="18" height="11" rx="2" />
        <path d="M7 11V7a5 5 0 0 1 10 0v4" />
      </svg>
    ),
    device: (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={strokeWidth} style={{ filter: `drop-shadow(${glow})` }}>
        <rect x="4" y="2" width="16" height="20" rx="2" />
        <line x1="12" y1="18" x2="12" y2="18" />
      </svg>
    ),
    cloud: (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={strokeWidth} style={{ filter: `drop-shadow(${glow})` }}>
        <path d="M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z" />
      </svg>
    ),
    bell: (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={strokeWidth} style={{ filter: `drop-shadow(${glow})` }}>
        <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
        <path d="M13.73 21a2 2 0 0 1-3.46 0" />
      </svg>
    ),
    palette: (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={strokeWidth} style={{ filter: `drop-shadow(${glow})` }}>
        <path d="M12 2a10 10 0 1 0 10 10 4 4 0 0 1-5-5 4 4 0 0 1-5-5" />
      </svg>
    ),
    shield: (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={strokeWidth} style={{ filter: `drop-shadow(${glow})` }}>
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
      </svg>
    ),
    clock: (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={strokeWidth} style={{ filter: `drop-shadow(${glow})` }}>
        <circle cx="12" cy="12" r="10" />
        <polyline points="12 6 12 12 16 14" />
      </svg>
    ),
    trash: (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={strokeWidth} style={{ filter: `drop-shadow(${glow})` }}>
        <polyline points="3 6 5 6 21 6" />
        <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
      </svg>
    ),
  };

  return icons[name] || null;
}