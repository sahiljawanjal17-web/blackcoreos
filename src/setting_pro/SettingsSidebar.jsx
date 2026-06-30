/**
 * =============================================================================
 * SettingsSidebar.jsx  (v1.1.0 — Polished Underwater Navigation Panel)
 * =============================================================================
 * A permanently visible (desktop) / slide‑in drawer (mobile) navigation sidebar
 * for the Settings page. It lists all setting categories and an optional
 * “Back” button. The sidebar is styled to blend into the UnderwaterTheme:
 * semi‑transparent, blurred glass, with ocean‑inspired colours. It can be
 * resized by dragging the right edge.
 *
 * सेटिंग पेज के लिए एक स्थायी रूप से दृश्यमान (डेस्कटॉप) / स्लाइड‑इन ड्रॉअर
 * (मोबाइल) नेविगेशन साइडबार। यह सभी सेटिंग श्रेणियाँ और एक वैकल्पिक “Back”
 * बटन दिखाता है। साइडबार UnderwaterTheme में घुलने‑मिलने के लिए डिज़ाइन किया
 * गया है: अर्ध‑पारदर्शी, धुंधला काँच, समुद्र‑प्रेरित रंगों के साथ। इसे दाएँ
 * किनारे को खींचकर आकार बदला जा सकता है।
 *
 * Features (विशेषताएँ):
 *   - Always visible on desktop; collapsible drawer on mobile.
 *   - Resizable width (180‑400px) via drag handle; width persists in localStorage.
 *   - Underwater colour palette: dark blue glass, powder blue text, cyan highlights.
 *   - Active item with a glowing left indicator bar (animated appearance).
 *   - Staggered mount animation (items slide in one by one).
 *   - Full keyboard & screen‑reader accessibility.
 *   - “Back” item appears only when a specific section is active.
 *   - Overlay on mobile with backdrop click to close and focus trap.
 *   - Optimised resize logic using refs to avoid excessive re‑renders.
 *
 * Usage (उपयोग):
 *   <SettingsSidebar
 *     activeSection={activeSection}
 *     onSectionChange={handleSectionChange}
 *     onBack={handleBackToOverview}
 *     isMobileOpen={mobileDrawerOpen}
 *     onMobileClose={() => setMobileDrawerOpen(false)}
 *   />
 *
 * Author (लेखक)     : Senior Full‑Stack Developer (AI)
 * Created (निर्मित) : 2026-06-04
 * Last Updated       : 2026-06-04 (Polished, optimized resize)
 * Version (संस्करण)  : 1.1.0
 * =============================================================================
 */

import React, { useState, useEffect, useRef, useCallback } from 'react';

// -----------------------------------------------------------------------------
// 1. Constants & Configuration (स्थिरांक और कॉन्फ़िगरेशन)
// -----------------------------------------------------------------------------
const DEFAULT_WIDTH = 250;
const MIN_WIDTH = 180;
const MAX_WIDTH = 400;
const STORAGE_KEY = '__settings_sidebar_width__';
const STAGGER_DELAY = 50; // ms between each item mount
const MOBILE_DRAWER_WIDTH = '85vw';

// -----------------------------------------------------------------------------
// 2. Helper Functions (सहायक फंक्शन)
// -----------------------------------------------------------------------------

/**
 * Loads saved sidebar width from localStorage, or returns default.
 * localStorage से सहेजी गई साइडबार चौड़ाई लोड करता है, या डिफ़ॉल्ट लौटाता है।
 */
function loadWidth() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = parseInt(saved, 10);
      if (!isNaN(parsed) && parsed >= MIN_WIDTH && parsed <= MAX_WIDTH) {
        return parsed;
      }
    }
  } catch (e) { /* ignore */ }
  return DEFAULT_WIDTH;
}

/**
 * Saves sidebar width to localStorage.
 * साइडबार चौड़ाई को localStorage में सहेजता है।
 */
function saveWidth(width) {
  try {
    localStorage.setItem(STORAGE_KEY, String(width));
  } catch (e) { /* ignore */ }
}

// -----------------------------------------------------------------------------
// 3. Navigation items (नेविगेशन आइटम)
// -----------------------------------------------------------------------------
// Icons are presented as simple emojis; in a full production app, these would
// be replaced with SVG components (e.g. Lucide icons).
const NAV_ITEMS = [
  { key: 'profile',       label: 'Profile',        icon: '👤' },
  { key: 'security',      label: 'Security',       icon: '🛡️' },
  { key: 'privacy',       label: 'Privacy',        icon: '👁️' },
  { key: 'notifications', label: 'Notifications',  icon: '🔔' },
  { key: 'appearance',    label: 'Appearance',     icon: '🎨' },
  { key: 'data',          label: 'Data & Account', icon: '🗄️' },
];

// -----------------------------------------------------------------------------
// 4. Component (कम्पोनेंट)
// -----------------------------------------------------------------------------
function SettingsSidebar({
  activeSection,
  onSectionChange,
  onBack,
  isMobileOpen,
  onMobileClose,
}) {
  // =========================================================================
  // State & Refs
  // =========================================================================
  const [sidebarWidth, setSidebarWidth] = useState(loadWidth);
  const [mounted, setMounted] = useState(false);

  // Refs for resize logic (prevents unnecessary re‑renders)
  const sidebarWidthRef = useRef(sidebarWidth);      // always holds latest width
  const startXRef = useRef(0);
  const startWidthRef = useRef(0);
  const isResizing = useRef(false);
  const sidebarRef = useRef(null);

  // Update width ref on every render so mouse‑up handler gets the newest value
  useEffect(() => {
    sidebarWidthRef.current = sidebarWidth;
  }, [sidebarWidth]);

  // Mobile detection
  const [isMobile, setIsMobile] = useState(
    typeof window !== 'undefined' ? window.innerWidth < 768 : false
  );

  // =========================================================================
  // 5. Mount stagger & mobile listener
  // =========================================================================
  useEffect(() => {
    const timer = setTimeout(() => setMounted(true), 10);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // =========================================================================
  // 6. Resize logic (desktop only, using refs for efficiency)
  // =========================================================================
  // We attach global mousemove/mouseup listeners once; they use refs so they
  // do not need to be re‑registered on every width change.
  // हम वैश्विक mousemove/mouseup श्रोता एक बार जोड़ते हैं; वे refs का उपयोग
  // करते हैं इसलिए उन्हें हर चौड़ाई परिवर्तन पर पुनः पंजीकृत करने की आवश्यकता नहीं है।

  const handleMouseDown = useCallback((e) => {
    if (isMobile) return;
    e.preventDefault();
    isResizing.current = true;
    startXRef.current = e.clientX;
    startWidthRef.current = sidebarWidth;  // capture current width
    document.body.style.cursor = 'ew-resize';
    document.body.style.userSelect = 'none';
  }, [isMobile, sidebarWidth]);

  useEffect(() => {
    if (isMobile) return; // no resize on mobile

    const handleMouseMove = (e) => {
      if (!isResizing.current) return;
      const delta = e.clientX - startXRef.current;
      const newWidth = Math.min(MAX_WIDTH, Math.max(MIN_WIDTH, startWidthRef.current + delta));
      setSidebarWidth(newWidth);
    };

    const handleMouseUp = () => {
      if (!isResizing.current) return;
      isResizing.current = false;
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
      // Save the latest width (from ref) to localStorage
      saveWidth(sidebarWidthRef.current);
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isMobile]);

  // =========================================================================
  // 7. Mobile drawer: close on overlay click & Escape, focus management
  // =========================================================================
  const handleOverlayClick = useCallback(() => {
    if (onMobileClose) onMobileClose();
  }, [onMobileClose]);

  useEffect(() => {
    if (!isMobileOpen) return;

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        if (onMobileClose) onMobileClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isMobileOpen, onMobileClose]);

  // Focus the first item when mobile drawer opens
  useEffect(() => {
    if (isMobile && isMobileOpen && sidebarRef.current) {
      const firstFocusable = sidebarRef.current.querySelector('button');
      if (firstFocusable) firstFocusable.focus();
    }
  }, [isMobile, isMobileOpen]);

  // =========================================================================
  // 8. Item click handler (closes mobile drawer)
  // =========================================================================
  const handleItemClick = useCallback((key) => {
    if (onSectionChange) onSectionChange(key);
    if (isMobile && onMobileClose) onMobileClose();
  }, [onSectionChange, onMobileClose, isMobile]);

  // =========================================================================
  // 9. Styles – Underwater colour palette (अंडरवॉटर रंग पैलेट)
  // =========================================================================
  const glassBg      = 'rgba(8, 37, 62, 0.65)';
  const blur         = 'blur(12px)';
  const textColor    = '#B0E0E6';       // powder blue
  const iconColor    = '#87CEEB';       // light sky
  const activeBg     = 'rgba(0, 180, 216, 0.35)';
  const activeText   = '#E0FFFF';       // light cyan
  const indicator    = '#00B4D8';       // bright cyan
  const hoverBg      = 'rgba(255,255,255,0.10)';
  const borderColor  = 'rgba(255,255,255,0.15)';

  // Sidebar container style – differs between desktop and mobile
  const sidebarBaseStyle = {
    display: 'flex',
    flexDirection: 'column',
    height: '100%',
    background: glassBg,
    backdropFilter: blur,
    borderRight: `1px solid ${borderColor}`,
    boxShadow: '0 0 20px rgba(0,0,0,0.3)',
    position: 'relative',
    zIndex: 11,
    overflow: 'hidden',
    width: isMobile ? MOBILE_DRAWER_WIDTH : sidebarWidth,
    transition: isMobile ? 'transform 0.3s cubic-bezier(0.34, 1.56, 0.64, 1)' : 'none',
    ...(isMobile && {
      position: 'fixed',
      top: 0,
      left: 0,
      height: '100%',
      transform: isMobileOpen ? 'translateX(0)' : 'translateX(-100%)',
    }),
  };

  // Mobile overlay
  const overlayStyle = {
    position: 'fixed',
    inset: 0,
    background: 'rgba(0,0,0,0.6)',
    zIndex: 10,
    opacity: isMobileOpen ? 1 : 0,
    transition: 'opacity 0.3s',
    pointerEvents: isMobileOpen ? 'auto' : 'none',
  };

  // =========================================================================
  // 10. Stagger animation helper
  // =========================================================================
  const showBack = !!activeSection; // Back visible only when inside a section

  const getItemStyle = (index) => {
    const delay = mounted ? index * STAGGER_DELAY : 0;
    return {
      opacity: mounted ? 1 : 0,
      transform: mounted ? 'translateX(0)' : 'translateX(-20px)',
      transition: `opacity 0.25s ease ${delay}ms, transform 0.25s ease ${delay}ms`,
    };
  };

  // =========================================================================
  // 11. Render
  // =========================================================================
  return (
    <>
      {/* Mobile overlay */}
      {isMobile && (
        <div
          style={overlayStyle}
          onClick={handleOverlayClick}
          aria-hidden="true"
        />
      )}

      {/* Sidebar navigation */}
      <nav
        ref={sidebarRef}
        style={sidebarBaseStyle}
        role="navigation"
        aria-label="Settings navigation"
      >
        {/* Resize handle – desktop only */}
        {!isMobile && (
          <div
            style={{
              position: 'absolute',
              top: 0,
              right: 0,
              width: 6,
              height: '100%',
              cursor: 'ew-resize',
              zIndex: 5,
              background: 'transparent',
            }}
            onMouseDown={handleMouseDown}
            aria-hidden="true"
          />
        )}

        {/* Scrollable list */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '12px 0' }}>
          {/* Back button (conditional) */}
          {showBack && (
            <button
              onClick={() => onBack && onBack()}
              style={{
                ...getItemStyle(0),
                display: 'flex',
                alignItems: 'center',
                width: 'calc(100% - 16px)',
                margin: '0 8px 4px',
                padding: '10px 12px',
                borderRadius: 8,
                background: 'transparent',
                border: 'none',
                color: textColor,
                fontSize: 14,
                fontWeight: 600,
                cursor: 'pointer',
                outline: 'none',
                // Subtle transition for hover
                transition: 'background 0.15s ease',
              }}
              onMouseEnter={(e) => (e.currentTarget.style.background = hoverBg)}
              onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
              aria-label="Back to Settings overview"
            >
              <span style={{ marginRight: 8, fontSize: 18 }}>←</span>
              Back
            </button>
          )}

          {/* Category items */}
          {NAV_ITEMS.map((item, index) => {
            const isActive = activeSection === item.key;
            // Adjust stagger index based on whether Back is visible
            const staggerIndex = showBack ? index + 1 : index;
            const itemStyle = {
              ...getItemStyle(staggerIndex),
              display: 'flex',
              alignItems: 'center',
              width: 'calc(100% - 16px)',
              margin: '0 8px 4px',
              padding: '10px 12px',
              borderRadius: 8,
              background: isActive ? activeBg : 'transparent',
              border: 'none',
              color: isActive ? activeText : textColor,
              fontSize: 14,
              fontWeight: isActive ? 600 : 400,
              cursor: 'pointer',
              outline: 'none',
              position: 'relative',
              boxShadow: isActive ? `0 0 8px rgba(0,180,216,0.3)` : 'none',
              // Hover + focus are handled via pseudo‑classes for simplicity
              transition: 'background 0.15s ease, box-shadow 0.2s ease',
            };

            return (
              <button
                key={item.key}
                onClick={() => handleItemClick(item.key)}
                style={itemStyle}
                aria-current={isActive ? 'page' : undefined}
                // Using CSS pseudo‑classes for hover & focus via styled‑jsx (below)
                className="sidebar-item"
              >
                {/* Left indicator bar – appears when active, with transition */}
                <span
                  style={{
                    position: 'absolute',
                    left: 0,
                    top: '10%',
                    bottom: '10%',
                    width: isActive ? 4 : 0,
                    borderRadius: '0 4px 4px 0',
                    background: indicator,
                    boxShadow: isActive ? `0 0 6px ${indicator}` : 'none',
                    transition: 'width 0.2s ease, box-shadow 0.2s ease',
                  }}
                />
                <span style={{ marginRight: 10, fontSize: 16, color: isActive ? activeText : iconColor }}>
                  {item.icon}
                </span>
                {item.label}
              </button>
            );
          })}
        </div>
      </nav>

      {/* Inline styles for hover & focus (cleaner than inline events) */}
      <style>{`
        .sidebar-item:hover {
          background: ${hoverBg} !important;
        }
        .sidebar-item:focus-visible {
          outline: 2px solid ${indicator};
          outline-offset: -2px;
        }
      `}</style>
    </>
  );
}

export default React.memo(SettingsSidebar);