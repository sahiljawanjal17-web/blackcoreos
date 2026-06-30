/**
 * =============================================================================
 * SettingsPage.jsx  (v1.0.0 — Master Orchestrator of the Settings Section)
 * =============================================================================
 * This component assembles all the pieces of the Settings experience:
 * underwater theme, sidebar, top bar, all setting sections, the Great Sage
 * Orb (notification + assistant), and the re‑authentication / confirmation
 * modals. It manages navigation state, provides auto‑save and security data
 * to every section, and keeps the Great Sage Orb informed of every save.
 *
 * यह कम्पोनेंट सेटिंग अनुभव के सभी टुकड़ों को जोड़ता है: अंडरवॉटर थीम,
 * साइडबार, शीर्ष पट्टी, सभी सेटिंग सेक्शन, ग्रेट सेज ऑर्ब (सूचना + सहायक),
 * और पुनः‑प्रमाणीकरण / पुष्टिकरण मोडल। यह नेविगेशन स्थिति प्रबंधित करता है,
 * हर सेक्शन को ऑटो‑सेव और सुरक्षा डेटा प्रदान करता है, और ग्रेट सेज ऑर्ब
 * को हर सेव की जानकारी देता है।
 *
 * Usage (उपयोग):
 *   This is the top‑level page for Settings. Render it inside a route or a
 *   conditional parent (e.g. <SettingsPage />). It expects to be wrapped in
 *   the same global providers as the rest of the app (e.g. context for
 *   user profile data).
 *
 * Author (लेखक)     : Senior Full‑Stack Developer (AI)
 * Created (निर्मित) : 2026-06-06
 * Version (संस्करण)  : 1.0.0
 * =============================================================================
 */

import React, { useState, useCallback, useMemo } from 'react';

// =============================================================================
// 1. Import all building blocks (सभी निर्माण खंडों को आयात करें)
// =============================================================================
import UnderwaterTheme from './UnderwaterTheme';
import SettingsSidebar from './SettingsSidebar';
import SettingsTopBar from './SettingsTopBar';
import GreatSageOrb from './shared/GreatSageOrb';
import ReAuthModal from './shared/ReAuthModal';
import ConfirmDialog from './shared/ConfirmDialog';

import ProfileSettings from './sections/ProfileSettings';
import SecuritySettings from './sections/SecuritySettings';
import PrivacySettings from './sections/PrivacySettings';
import NotificationSettings from './sections/NotificationSettings';
import AppearanceSettings from './sections/AppearanceSettings';
import DataAccountSettings from './sections/DataAccountsSettings';

import { useAutoSave } from './hook/UseAutoSave';
import { useSecurityProfile } from './hook/UseSecurityProfile';

// -----------------------------------------------------------------------------
// 2. Mock data providers – in a real app these would come from a global store
//    नकली डेटा प्रदाता – वास्तविक ऐप में ये वैश्विक स्टोर से आएँगे
// -----------------------------------------------------------------------------
const MOCK_PROFILE = {
  name: 'Amit Kumar',
  username: '@amit_kr',
  email: 'amit@example.com',
  bio: 'Full‑stack developer & anime fan.',
  tags: ['react', 'node', 'design'],
  photoURL: null,
};

const MOCK_SECURITY = {
  password: 'Str0ng!Pass',
  devices: [
    { id: 'd1', name: 'Chrome on Mac', trusted: true, lastActive: '2026-06-05T08:30:00Z' },
    { id: 'd2', name: 'Firefox on Phone', trusted: false, lastActive: '2026-06-04T20:15:00Z' },
  ],
  twoFAEnabled: false,
  backupCodes: [],
  recentActivities: [
    { type: 'login', success: true, deviceId: 'd1', deviceName: 'Chrome on Mac', timestamp: '2026-06-06T10:00:00Z' },
    { type: 'login', success: false, deviceId: 'd2', deviceName: 'Firefox on Phone', timestamp: '2026-06-05T22:00:00Z' },
    { type: 'login', success: false, deviceId: 'unknown', deviceName: 'Unknown Device', timestamp: '2026-06-05T21:00:00Z' },
  ],
  securityScore: 75,
  threatLevel: 'safe',
};

const MOCK_PRIVACY = {
  profileVisibility: 'members',
  showOnlineStatus: true,
  allowActivitySharing: false,
};

const MOCK_NOTIFICATIONS = {
  emailNotifications: true,
  newMessageAlerts: true,
  systemAnnouncements: false,
  loginAlerts: true,
  pushNotifications: false,
};

const MOCK_APPEARANCE = {
  theme: 'system',
  language: 'english',
  fontSize: 2,
};

// A fake async save handler (replace with your real API call)
const saveHandler = async (data) => {
  console.log('[Persist] Saving...', data);
  // Simulate network delay
  await new Promise(resolve => setTimeout(resolve, 300));
  // In production, call your backend API here.
};

// =============================================================================
// 3. Main Component (मुख्य कम्पोनेंट)
// =============================================================================
function SettingsPage() {
  // =========================================================================
  // 3a. Navigation state (नेविगेशन स्थिति)
  // =========================================================================
  // activeSection: null means the settings overview page is shown.
  // Otherwise, it is one of: 'profile','security','privacy','notifications','appearance','data'.
  const [activeSection, setActiveSection] = useState(null);

  // Mobile sidebar open/close
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);

  // =========================================================================
  // 3b. Modal states (मोडल स्थितियाँ)
  // =========================================================================
  const [reauthOpen, setReauthOpen] = useState(false);
  const [reauthCallback, setReauthCallback] = useState(null); // function to call after success

  const [confirmOpen, setConfirmOpen] = useState(false);
  const [confirmConfig, setConfirmConfig] = useState(null); // { title, message, variant, confirmText, onConfirm }

  // =========================================================================
  // 3c. Auto‑save & Security hooks (ऑटो‑सेव और सुरक्षा हुक)
  // =========================================================================
  const {
    triggerSave,
    saveNow,
    mode,
    setMode,
    status,
    getCurrentMessage,
  } = useAutoSave(saveHandler, { debounceMs: 500 });

  // We pass the current security data to the security hook.
  // In a real app, this data would come from a context/store and be reactive.
  const securityProfile = useSecurityProfile(MOCK_SECURITY);

  // =========================================================================
  // 3d. Handlers for ReAuth / Confirm (री‑ऑथ / पुष्टि हैंडलर)
  // =========================================================================
  const handleReAuthRequest = useCallback((callback) => {
    setReauthCallback(() => callback);
    setReauthOpen(true);
  }, []);

  const handleReAuthVerify = useCallback(async (password) => {
    // Fake verification – replace with actual API call
    if (password === 'wrong') throw new Error('Incorrect password');
    // On success, close modal and fire stored callback
    setReauthOpen(false);
    if (reauthCallback) {
      reauthCallback();
      setReauthCallback(null);
    }
  }, [reauthCallback]);

  const handleConfirmRequest = useCallback((config) => {
    setConfirmConfig(config);
    setConfirmOpen(true);
  }, []);

  const handleConfirmClose = useCallback(() => {
    setConfirmOpen(false);
    setConfirmConfig(null);
  }, []);

  // =========================================================================
  // 3e. Navigation & Back handlers (नेविगेशन और वापसी हैंडलर)
  // =========================================================================
  const handleSectionChange = useCallback((section) => {
    setActiveSection(section);
    // Close mobile drawer after selection
    setMobileDrawerOpen(false);
  }, []);

  const handleBackToOverview = useCallback(() => {
    setActiveSection(null);
  }, []);

  const handleMenuToggle = useCallback(() => {
    setMobileDrawerOpen(prev => !prev);
  }, []);

  // =========================================================================
  // 3f. Determine which section to render (कौन सा सेक्शन दिखाएँ)
  // =========================================================================
  const renderSection = useMemo(() => {
    // Common props that all sections receive
    const commonProps = {
      onSaveDebounced: triggerSave,
      onSaveImmediate: saveNow,
    };

    switch (activeSection) {
      case 'profile':
        return (
          <ProfileSettings
            profileData={MOCK_PROFILE}
            {...commonProps}
            onEmailChangeRequest={handleReAuthRequest}
          />
        );
      case 'security':
        return (
          <SecuritySettings
            securityData={MOCK_SECURITY}
            {...commonProps}
            onReAuthRequest={handleReAuthRequest}
          />
        );
      case 'privacy':
        return (
          <PrivacySettings
            privacyData={MOCK_PRIVACY}
            onSaveImmediate={saveNow}
          />
        );
      case 'notifications':
        return (
          <NotificationSettings
            notificationData={MOCK_NOTIFICATIONS}
            onSaveImmediate={saveNow}
          />
        );
      case 'appearance':
        return (
          <AppearanceSettings
            appearanceData={MOCK_APPEARANCE}
            onSaveImmediate={saveNow}
          />
        );
      case 'data':
        return (
          <DataAccountSettings
            onReAuthRequest={handleReAuthRequest}
            onConfirmRequest={handleConfirmRequest}
            // The actual API calls are handled by the parent (placeholder for now)
            onDownloadData={() => console.log('Download data')}
            onDeactivateAccount={() => console.log('Deactivate account')}
            onDeleteAccount={() => console.log('Delete account')}
          />
        );
      default:
        // Overview / Welcome page
        return (
          <div style={{
            flex: 1,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexDirection: 'column',
            color: '#B0E0E6',
          }}>
            <h2 style={{ fontSize: 28, marginBottom: 8 }}>Settings</h2>
            <p style={{ color: '#87CEEB' }}>Select a category from the sidebar to start.</p>
          </div>
        );
    }
  }, [activeSection, triggerSave, saveNow, handleReAuthRequest, handleConfirmRequest]);

  // =========================================================================
  // 4. Render (रेंडर)
  // =========================================================================
  return (
    <UnderwaterTheme>
      {/* Sidebar – always visible on desktop, drawer on mobile */}
      <SettingsSidebar
        activeSection={activeSection}
        onSectionChange={handleSectionChange}
        onBack={handleBackToOverview}
        isMobileOpen={mobileDrawerOpen}
        onMobileClose={() => setMobileDrawerOpen(false)}
      />

      {/* Main content area */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        {/* Top bar with rings and mobile hamburger */}
        <SettingsTopBar
          profileCompleteness={0}   // TODO: compute from actual profile data
          securityScore={securityProfile.securityScore}
          threatLevel={securityProfile.securityProfile.threatLevel}
          isSaving={status === 'saving'}
          onMenuToggle={handleMenuToggle}
          isMobileMenuOpen={mobileDrawerOpen}
          isMobile={false}           // can be derived from a hook, e.g., useMediaQuery
        />

        {/* Scrollable section content */}
        <div style={{
          flex: 1,
          overflowY: 'auto',
          padding: '24px',
          // Glass‑like container inside the underwater world
          background: 'rgba(8, 37, 62, 0.3)',
          backdropFilter: 'blur(8px)',
        }}>
          {/* Back button inside the section (extra navigation) */}
          {activeSection && (
            <button
              onClick={handleBackToOverview}
              style={{
                background: 'transparent',
                border: 'none',
                color: '#87CEEB',
                fontSize: 14,
                cursor: 'pointer',
                marginBottom: 16,
                display: 'flex',
                alignItems: 'center',
                gap: 4,
              }}
            >
              ← Back to Settings
            </button>
          )}
          {renderSection}
        </div>
      </div>

      {/* Great Sage Orb – placed in the bottom‑right corner */}
      <GreatSageOrb
        mode={mode}
        setMode={setMode}
        status={status}
        getCurrentMessage={getCurrentMessage}
      />

      {/* Re‑authentication modal (global) */}
      <ReAuthModal
        open={reauthOpen}
        onClose={() => { setReauthOpen(false); setReauthCallback(null); }}
        onVerify={handleReAuthVerify}
      />

      {/* Confirmation dialog (global) */}
      {confirmConfig && (
        <ConfirmDialog
          open={confirmOpen}
          onClose={handleConfirmClose}
          onConfirm={confirmConfig.onConfirm}
          title={confirmConfig.title}
          message={confirmConfig.message}
          variant={confirmConfig.variant || 'info'}
          confirmText={confirmConfig.confirmText}
          onCancel={handleConfirmClose}
        />
      )}
    </UnderwaterTheme>
  );
}

export default SettingsPage;