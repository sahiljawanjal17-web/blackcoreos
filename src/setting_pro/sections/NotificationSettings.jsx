/**
 * =============================================================================
 * sections/NotificationSettings.jsx  (v1.1.0 — Underwater Notification Panel)
 * =============================================================================
 * Allows the user to control email & push notification preferences inside the
 * Settings page. Every toggle change is saved immediately (no debounce) and
 * announced by the GreatSageOrb. The UI uses glass‑morphism cards, the
 * reusable ToggleSwitch component, and underwater‑themed colours. When the
 * master email toggle is switched off, all sub‑toggles are automatically
 * disabled and turned off – a common UX pattern that prevents contradictory
 * states.
 *
 * उपयोगकर्ता को सेटिंग पेज के अंदर ईमेल और पुश सूचना प्राथमिकताएँ नियंत्रित
 * करने देता है। हर टॉगल परिवर्तन तुरंत सेव होता है और GreatSageOrb द्वारा
 * सूचित किया जाता है। UI में ग्लास‑मॉर्फ़िज़्म कार्ड, पुन: प्रयोज्य
 * ToggleSwitch और अंडरवॉटर‑थीम वाले रंगों का उपयोग किया गया है। जब मास्टर
 * ईमेल टॉगल बंद किया जाता है, तो सभी उप‑टॉगल स्वचालित रूप से निष्क्रिय और
 * बंद हो जाते हैं – एक सामान्य UX पैटर्न जो विरोधाभासी स्थितियों को रोकता है。
 *
 * Key Features (मुख्य विशेषताएँ):
 *   - Master "Email Notifications" toggle with dependent sub‑toggles.
 *   - Sub‑toggles: New Message Alerts, System Announcements, Login Alerts.
 *   - Independent "Push Notifications" toggle.
 *   - All changes are saved immediately via `saveNow`.
 *   - Underwater‑themed colours passed to ToggleSwitch (cyan, light blue).
 *   - Disabled state gracefully reduces opacity on sub‑toggles.
 *   - Accessible: proper labels, keyboard navigation, ARIA attributes.
 *   - Fully commented in both English and Hindi for maintainability.
 *
 * Usage (उपयोग):
 *   <NotificationSettings
 *     notificationData={userNotifications}
 *     onSaveImmediate={saveNow}
 *   />
 *
 * Author (लेखक)     : Senior Full‑Stack Developer (AI)
 * Created (निर्मित) : 2026-06-05
 * Last Updated       : 2026-06-05 (Polished, underwater colors, rich comments)
 * Version (संस्करण)  : 1.1.0
 * =============================================================================
 */

import React, { useState, useEffect, useCallback } from 'react';
import ToggleSwitch from '../shared/ToggleSwitch';

// -----------------------------------------------------------------------------
// 1. Underwater theme colours for ToggleSwitch
// -----------------------------------------------------------------------------
// We customise the ToggleSwitch colours to blend with the deep‑sea environment.
// हम ToggleSwitch के रंगों को गहरे‑समुद्र के वातावरण के अनुरूप अनुकूलित करते हैं।
const TOGGLE_ACTIVE_COLOR   = '#00B4D8'; // bright cyan – like underwater light
const TOGGLE_INACTIVE_COLOR = 'rgba(255,255,255,0.18)'; // subtle glass
const TOGGLE_THUMB_COLOR    = '#E0FFFF'; // light cyan – bubble‑like

// -----------------------------------------------------------------------------
// 2. Main Component
// -----------------------------------------------------------------------------
function NotificationSettings({
  notificationData,       // current notification settings object
  onSaveImmediate,        // function to call for immediate save (saveNow)
}) {
  // ===========================================================================
  // Local state – initialised from props with safe defaults
  // स्थानीय स्थिति – props से सुरक्षित डिफ़ॉल्ट के साथ आरम्भ
  // ===========================================================================
  const [localNotif, setLocalNotif] = useState(() => ({
    emailNotifications: true,          // master email toggle
    newMessageAlerts: true,
    systemAnnouncements: true,
    loginAlerts: true,
    pushNotifications: false,
    ...notificationData,               // merge any existing data
  }));

  // Keep local state in sync when the parent data changes (e.g. after a server refresh)
  // माता‑पिता डेटा बदलने पर स्थानीय स्थिति को सिंक रखें (उदा. सर्वर रिफ्रेश के बाद)
  useEffect(() => {
    if (notificationData) {
      setLocalNotif(prev => ({ ...prev, ...notificationData }));
    }
  }, [notificationData]);

  // ===========================================================================
  // Generic save helper – updates local state and triggers immediate save
  // सामान्य सेव सहायक – स्थानीय स्थिति अपडेट करता है और तत्काल सेव ट्रिगर करता है
  // ===========================================================================
  const saveAndNotify = useCallback((field, value) => {
    // Start with a copy of current local settings
    // वर्तमान स्थानीय सेटिंग्स की प्रतिलिपि से शुरू करें
    const updated = { ...localNotif, [field]: value };

    // -----------------------------------------------------------------------
    // Smart dependency: if the master email toggle is turned OFF,
    // automatically turn off all dependent sub‑toggles. This ensures the UI
    // never shows a sub‑toggle as ON while the master is OFF.
    // स्मार्ट निर्भरता: यदि मास्टर ईमेल टॉगल बंद किया जाता है, तो सभी
    // आश्रित उप‑टॉगल स्वतः बंद कर दें। इससे UI कभी भी उप‑टॉगल को चालू
    // नहीं दिखाएगा जबकि मास्टर बंद हो।
    // -----------------------------------------------------------------------
    if (field === 'emailNotifications' && !value) {
      updated.newMessageAlerts = false;
      updated.systemAnnouncements = false;
      updated.loginAlerts = false;
    }

    // Apply the updated state locally (so UI reflects immediately)
    // अद्यतन स्थिति को स्थानीय रूप से लागू करें (ताकि UI तुरंत दिखाई दे)
    setLocalNotif(updated);

    // Persist immediately – Notification settings are non‑critical and should
    // feel instantaneous.
    // तुरंत संग्रहीत करें – सूचना सेटिंग्स गैर‑महत्वपूर्ण हैं और तत्काल
    // महसूस होनी चाहिए।
    onSaveImmediate(updated, { section: 'Notifications', fieldName: field });
  }, [localNotif, onSaveImmediate]);

  // ===========================================================================
  // Individual toggle handlers
  // प्रत्येक टॉगल के लिए हैंडलर
  // ===========================================================================
  const handleEmailMasterChange        = useCallback((v) => saveAndNotify('emailNotifications', v), [saveAndNotify]);
  const handleNewMessageChange         = useCallback((v) => saveAndNotify('newMessageAlerts', v), [saveAndNotify]);
  const handleSystemAnnouncementsChange= useCallback((v) => saveAndNotify('systemAnnouncements', v), [saveAndNotify]);
  const handleLoginAlertsChange        = useCallback((v) => saveAndNotify('loginAlerts', v), [saveAndNotify]);
  const handlePushNotificationsChange  = useCallback((v) => saveAndNotify('pushNotifications', v), [saveAndNotify]);

  // ===========================================================================
  // Derived state: are the email sub‑toggles disabled?
  // व्युत्पन्न स्थिति: क्या ईमेल उप‑टॉगल निष्क्रिय हैं?
  // ===========================================================================
  const emailMasterOff = !localNotif.emailNotifications;

  // ===========================================================================
  // Styling – glass‑morphism cards matching the UnderwaterTheme
  // स्टाइलिंग – अंडरवॉटरथीम से मेल खाते ग्लास‑मॉर्फ़िज़्म कार्ड
  // ===========================================================================
  const glassCard = {
    background: 'rgba(8, 37, 62, 0.55)',
    backdropFilter: 'blur(12px)',
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    border: '1px solid rgba(255,255,255,0.12)',
    boxShadow: '0 4px 20px rgba(0,0,0,0.3)',
  };

  // Row style for each setting line – clean flex layout
  // प्रत्येक सेटिंग पंक्ति के लिए शैली – साफ़ फ्लेक्स लेआउट
  const rowStyle = {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '10px 0',
    borderBottom: '1px solid rgba(255,255,255,0.06)',
  };

  // Text colours
  const labelColor = '#87CEEB';   // light sky blue
  const textColor = '#B0E0E6';    // powder blue

  // ===========================================================================
  // Render
  // ===========================================================================
  return (
    <div style={{ maxWidth: 560, margin: '0 auto' }}>
      {/* ------------------------------------------------------------------- */}
      {/* Email Notifications Section                                        */}
      {/* ------------------------------------------------------------------- */}
      <div style={glassCard}>
        <div style={{ color: labelColor, fontSize: 13, fontWeight: 600, marginBottom: 12 }}>
          Email Notifications
        </div>

        {/* Master email toggle */}
        <div style={rowStyle}>
          <div>
            <span style={{ color: textColor, fontSize: 14 }}>Email Notifications</span>
            <div style={{ color: labelColor, fontSize: 12, marginTop: 2 }}>
              Receive email alerts
            </div>
          </div>
          <ToggleSwitch
            checked={localNotif.emailNotifications}
            onChange={handleEmailMasterChange}
            size="sm"
            activeColor={TOGGLE_ACTIVE_COLOR}
            inactiveColor={TOGGLE_INACTIVE_COLOR}
            thumbColor={TOGGLE_THUMB_COLOR}
            aria-label="Email notifications master toggle"
          />
        </div>

        {/* Sub‑toggles – they become visually muted when the master is off.
            The opacity transition provides smooth feedback. */}
        <div style={{
          opacity: emailMasterOff ? 0.45 : 1,
          transition: 'opacity 0.3s ease',
          pointerEvents: emailMasterOff ? 'none' : 'auto',
        }}>
          {/* New Message Alerts */}
          <div style={rowStyle}>
            <div>
              <span style={{ color: textColor, fontSize: 14 }}>New Message Alerts</span>
              <div style={{ color: labelColor, fontSize: 12, marginTop: 2 }}>
                Get notified of new messages
              </div>
            </div>
            <ToggleSwitch
              checked={localNotif.newMessageAlerts}
              onChange={handleNewMessageChange}
              disabled={emailMasterOff}
              size="sm"
              activeColor={TOGGLE_ACTIVE_COLOR}
              inactiveColor={TOGGLE_INACTIVE_COLOR}
              thumbColor={TOGGLE_THUMB_COLOR}
              aria-label="New message alerts"
            />
          </div>

          {/* System Announcements */}
          <div style={rowStyle}>
            <div>
              <span style={{ color: textColor, fontSize: 14 }}>System Announcements</span>
              <div style={{ color: labelColor, fontSize: 12, marginTop: 2 }}>
                Updates and important notices
              </div>
            </div>
            <ToggleSwitch
              checked={localNotif.systemAnnouncements}
              onChange={handleSystemAnnouncementsChange}
              disabled={emailMasterOff}
              size="sm"
              activeColor={TOGGLE_ACTIVE_COLOR}
              inactiveColor={TOGGLE_INACTIVE_COLOR}
              thumbColor={TOGGLE_THUMB_COLOR}
              aria-label="System announcements"
            />
          </div>

          {/* Login Alerts */}
          <div style={rowStyle}>
            <div>
              <span style={{ color: textColor, fontSize: 14 }}>Login Alerts</span>
              <div style={{ color: labelColor, fontSize: 12, marginTop: 2 }}>
                Be alerted of new sign‑ins
              </div>
            </div>
            <ToggleSwitch
              checked={localNotif.loginAlerts}
              onChange={handleLoginAlertsChange}
              disabled={emailMasterOff}
              size="sm"
              activeColor={TOGGLE_ACTIVE_COLOR}
              inactiveColor={TOGGLE_INACTIVE_COLOR}
              thumbColor={TOGGLE_THUMB_COLOR}
              aria-label="Login alerts"
            />
          </div>
        </div>
      </div>

      {/* ------------------------------------------------------------------- */}
      {/* Push Notifications Section                                         */}
      {/* ------------------------------------------------------------------- */}
      <div style={glassCard}>
        <div style={{ color: labelColor, fontSize: 13, fontWeight: 600, marginBottom: 12 }}>
          Push Notifications
        </div>

        <div style={rowStyle}>
          <div>
            <span style={{ color: textColor, fontSize: 14 }}>Push Notifications</span>
            <div style={{ color: labelColor, fontSize: 12, marginTop: 2 }}>
              Receive push notifications in your browser
            </div>
          </div>
          <ToggleSwitch
            checked={localNotif.pushNotifications}
            onChange={handlePushNotificationsChange}
            size="sm"
            activeColor={TOGGLE_ACTIVE_COLOR}
            inactiveColor={TOGGLE_INACTIVE_COLOR}
            thumbColor={TOGGLE_THUMB_COLOR}
            aria-label="Push notifications"
          />
        </div>
      </div>
    </div>
  );
}

export default React.memo(NotificationSettings);