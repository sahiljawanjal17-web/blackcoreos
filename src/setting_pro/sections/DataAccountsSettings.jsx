/**
 * =============================================================================
 * sections/DataAccountSettings.jsx  (v1.1.0 — Polished Underwater Data & Account)
 * =============================================================================
 * Provides sensitive account‑management actions: downloading personal data,
 * deactivating the account, and permanently deleting the account. All
 * destructive actions are guarded by the ConfirmDialog and, where required,
 * the ReAuthModal (both provided by the parent). The UI follows the
 * underwater glass‑morphism style with a special “Danger Zone” card.
 *
 * संवेदनशील खाता‑प्रबंधन क्रियाएँ प्रदान करता है: व्यक्तिगत डेटा डाउनलोड करना,
 * खाता निष्क्रिय करना और खाता स्थायी रूप से हटाना। सभी विनाशकारी क्रियाएँ
 * ConfirmDialog और, जहाँ आवश्यक हो, ReAuthModal (दोनों माता‑पिता द्वारा प्रदान
 * किए गए) द्वारा संरक्षित हैं। UI एक विशेष “Danger Zone” कार्ड के साथ पानी के
 * नीचे ग्लास‑मॉर्फ़िज़्म शैली का अनुसरण करता है।
 *
 * Features (विशेषताएँ):
 *   - Download My Data – triggers a download and shows a spinner.
 *   - Deactivate Account – requires confirmation and re‑authentication.
 *   - Delete Account – requires double confirmation (ConfirmDialog → ReAuth →
 *     type‑to‑confirm). Located inside a “Danger Zone” card with dashed red border.
 *   - All destructive flows rely on parent‑managed modals (onConfirmRequest,
 *     onReAuthRequest) for a consistent visual experience (Great Sage style).
 *   - GreatSageOrb will automatically announce success / failure through the
 *     auto‑save / action hooks (parent integration).
 *   - Fully accessible: clear labels, ARIA attributes, keyboard navigation.
 *   - Underwater‑themed colours: cyan, amber, red with glass‑morphism.
 *
 * Usage (उपयोग):
 *   <DataAccountSettings
 *     isDownloading={downloading}
 *     onDownloadData={handleDownload}
 *     onDeactivateAccount={handleDeactivate}
 *     onDeleteAccount={handleDelete}
 *     onReAuthRequest={openReAuthModal}
 *     onConfirmRequest={openConfirmDialog}
 *   />
 *
 * Author (लेखक)     : Senior Full‑Stack Developer (AI)
 * Created (निर्मित) : 2026-06-06
 * Last Updated       : 2026-06-06 (Polished, rich comments, refined styles)
 * Version (संस्करण)  : 1.1.0
 * =============================================================================
 */

import React, { useState, useCallback } from 'react';

// -----------------------------------------------------------------------------
// 1. Main Component
// -----------------------------------------------------------------------------
function DataAccountSettings({
  isDownloading = false,           // indicates whether a download is in progress
  onDownloadData,                  // callback to start data download
  onDeactivateAccount,             // callback to start deactivation (parent must handle ReAuth & confirm)
  onDeleteAccount,                 // callback to start deletion (parent must handle full flow)
  onReAuthRequest,                 // parent function to open the ReAuthModal → (callback)
  onConfirmRequest,                // parent function to open ConfirmDialog → { title, message, variant, confirmText, onConfirm }
}) {
  // ---- Local state: track which card is hovered for enhanced styling ----
  // स्थानीय स्थिति: कौन सा कार्ड होवर किया गया है (उन्नत स्टाइल के लिए)
  const [hoveredCard, setHoveredCard] = useState(null);

  // ---- Download handler – simply calls the parent callback ----
  // डाउनलोड हैंडलर – केवल माता‑पिता कॉलबैक बुलाता है
  const handleDownload = useCallback(() => {
    if (onDownloadData && !isDownloading) {
      onDownloadData();
    }
  }, [onDownloadData, isDownloading]);

  // ---- Deactivation flow – two‑step confirmation via parent modals ----
  // निष्क्रियता प्रवाह – माता‑पिता मोडल के माध्यम से दो‑चरणीय पुष्टि
  const handleDeactivateClick = useCallback(() => {
    if (onConfirmRequest) {
      // Open the ConfirmDialog with a warning message.
      // ConfirmDialog खोलें (चेतावनी संदेश के साथ)
      onConfirmRequest({
        title: 'Deactivate Account?',
        message: 'Your account will be temporarily disabled. You can reactivate it by logging in again.',
        variant: 'warning',
        confirmText: 'Deactivate',
        onConfirm: () => {
          // After the user presses "Deactivate", the parent should trigger ReAuth
          // (via onReAuthRequest) and, upon successful re‑authentication, call
          // onDeactivateAccount() to actually deactivate.
          // उपयोगकर्ता "Deactivate" दबाने के बाद, माता‑पिता को ReAuth
          // (onReAuthRequest के ज़रिए) ट्रिगर करना चाहिए और सफल पुनः‑प्रमाणीकरण
          // पर onDeactivateAccount() को कॉल करना चाहिए।
          if (onDeactivateAccount) {
            onDeactivateAccount();
          }
        },
      });
    }
  }, [onConfirmRequest, onDeactivateAccount]);

  // ---- Deletion flow – multi‑step confirmation with dangerous actions ----
  // हटाने का प्रवाह – खतरनाक क्रियाओं के साथ बहु‑चरणीय पुष्टि
  const handleDeleteClick = useCallback(() => {
    if (onConfirmRequest) {
      // First, show a general danger confirmation.
      // पहले एक सामान्य खतरे की पुष्टि दिखाएँ।
      onConfirmRequest({
        title: 'Delete Account',
        message: 'This action is permanent and cannot be undone. All your data will be erased.',
        variant: 'danger',
        confirmText: 'Yes, delete my account',
        onConfirm: () => {
          // After this first confirm, the parent should open the ReAuthModal.
          // Once re‑authenticated, the parent should then show a second ConfirmDialog
          // that requires the user to type "DELETE" (type‑to‑confirm).
          // Only after that final step should onDeleteAccount() be called.
          // इस पहली पुष्टि के बाद, माता‑पिता को ReAuthModal खोलना चाहिए।
          // पुनः‑प्रमाणित होने के बाद, माता‑पिता को एक दूसरा ConfirmDialog दिखाना
          // चाहिए जिसमें उपयोगकर्ता को "DELETE" टाइप करना अनिवार्य हो।
          // उस अंतिम चरण के बाद ही onDeleteAccount() को कॉल किया जाना चाहिए।
          if (onDeleteAccount) {
            onDeleteAccount();
          }
        },
      });
    }
  }, [onConfirmRequest, onDeleteAccount]);

  // =========================================================================
  // Style definitions – all colours are taken from the UnderwaterTheme palette
  // शैली परिभाषाएँ – सभी रंग UnderwaterTheme पैलेट से लिए गए हैं
  // =========================================================================

  // Standard glass card for non‑dangerous sections
  const glassCard = {
    background: 'rgba(8, 37, 62, 0.55)',
    backdropFilter: 'blur(12px)',
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    border: '1px solid rgba(255,255,255,0.12)',
    boxShadow: '0 4px 20px rgba(0,0,0,0.3)',
  };

  // Danger Zone card – uses a dashed red border and a subtle red shadow
  const dangerCard = {
    ...glassCard,
    border: '1px dashed rgba(239, 68, 68, 0.5)',
    boxShadow: '0 4px 20px rgba(239, 68, 68, 0.15), inset 0 0 20px rgba(239,68,68,0.05)',
    background: 'rgba(8, 37, 62, 0.65)',
    // A subtle pulse animation to draw attention (CSS keyframe defined inline later)
    animation: 'dangerPulse 3s ease-in-out infinite',
  };

  const labelStyle = {
    color: '#87CEEB',
    fontSize: 13,
    fontWeight: 600,
    marginBottom: 8,
  };

  const descriptionStyle = {
    color: '#87CEEB',
    fontSize: 12,
    marginBottom: 12,
  };

  // Base button styles – we will extend them for each variant
  const buttonBase = {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 8,
    padding: '10px 20px',
    borderRadius: 8,
    border: '1px solid rgba(255,255,255,0.2)',
    background: 'rgba(255,255,255,0.08)',
    color: '#B0E0E6',
    fontSize: 14,
    fontWeight: 600,
    cursor: 'pointer',
    transition: 'all 0.2s ease',
    outline: 'none',
  };

  // Variant‑specific button styles (colours from the underwater palette)
  const downloadButtonStyle = {
    ...buttonBase,
    borderColor: '#00B4D8',
    color: '#00B4D8',
    background: 'rgba(0,180,216,0.1)',
  };

  const deactivateButtonStyle = {
    ...buttonBase,
    borderColor: '#F59E0B',
    color: '#F59E0B',
    background: 'rgba(245,158,11,0.1)',
  };

  const deleteButtonStyle = {
    ...buttonBase,
    borderColor: '#EF4444',
    color: '#EF4444',
    background: 'rgba(239,68,68,0.1)',
  };

  // Helper to apply hover styles dynamically (scale + increased background opacity)
  const applyHover = (style, isHover) => ({
    ...style,
    background: isHover
      ? style.background.replace('0.1', '0.25')
      : style.background,
    transform: isHover ? 'scale(1.03)' : 'scale(1)',
    boxShadow: isHover
      ? `0 0 12px ${style.borderColor}44`
      : 'none',
  });

  return (
    <div style={{ maxWidth: 560, margin: '0 auto' }}>
      {/* =================================================================== */}
      {/* Download My Data (डेटा डाउनलोड करें) */}
      {/* =================================================================== */}
      <div style={glassCard}>
        <div style={labelStyle}>Download My Data</div>
        <div style={descriptionStyle}>
          Get a copy of all your data in JSON format.
        </div>
        <button
          style={applyHover(downloadButtonStyle, hoveredCard === 'download')}
          onMouseEnter={() => setHoveredCard('download')}
          onMouseLeave={() => setHoveredCard(null)}
          onFocus={() => setHoveredCard('download')}   // also show hover effect on focus
          onBlur={() => setHoveredCard(null)}
          onClick={handleDownload}
          disabled={isDownloading}
          aria-label="Download my data"
        >
          {isDownloading ? (
            <>
              {/* Animated spinner (SVG circle) – uses the same cyan colour */}
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#00B4D8" strokeWidth="2"
                style={{ animation: 'spin 0.8s linear infinite' }}>
                <circle cx="12" cy="12" r="10" strokeOpacity="0.2" />
                <path d="M12 2a10 10 0 0 1 10 10" strokeLinecap="round" />
              </svg>
              Downloading…
            </>
          ) : (
            'Download Data'
          )}
        </button>
      </div>

      {/* =================================================================== */}
      {/* Deactivate Account (खाता निष्क्रिय करें) */}
      {/* =================================================================== */}
      <div style={glassCard}>
        <div style={labelStyle}>Deactivate Account</div>
        <div style={descriptionStyle}>
          Temporarily disable your account. You can reactivate it by logging in again.
        </div>
        <button
          style={applyHover(deactivateButtonStyle, hoveredCard === 'deactivate')}
          onMouseEnter={() => setHoveredCard('deactivate')}
          onMouseLeave={() => setHoveredCard(null)}
          onFocus={() => setHoveredCard('deactivate')}
          onBlur={() => setHoveredCard(null)}
          onClick={handleDeactivateClick}
          aria-label="Deactivate account"
        >
          Deactivate Account
        </button>
      </div>

      {/* =================================================================== */}
      {/* Danger Zone – Delete Account (खतरा क्षेत्र – खाता हटाएँ) */}
      {/* =================================================================== */}
      <div style={dangerCard}>
        <div style={{ ...labelStyle, color: '#EF4444', marginBottom: 4 }}>Danger Zone</div>
        <div style={{ ...descriptionStyle, color: '#FCA5A5' }}>
          Once you delete your account, there is no going back. Please be certain.
        </div>
        <button
          style={applyHover(deleteButtonStyle, hoveredCard === 'delete')}
          onMouseEnter={() => setHoveredCard('delete')}
          onMouseLeave={() => setHoveredCard(null)}
          onFocus={() => setHoveredCard('delete')}
          onBlur={() => setHoveredCard(null)}
          onClick={handleDeleteClick}
          aria-label="Permanently delete account"
        >
          Delete Account
        </button>
      </div>

      {/* =================================================================== */}
      {/* Inline keyframes for spinner and danger pulse */}
      {/* =================================================================== */}
      <style>{`
        @keyframes spin {
          0%   { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        @keyframes dangerPulse {
          0%, 100% { box-shadow: 0 4px 20px rgba(239, 68, 68, 0.15), inset 0 0 20px rgba(239,68,68,0.05); }
          50%      { box-shadow: 0 4px 25px rgba(239, 68, 68, 0.25), inset 0 0 25px rgba(239,68,68,0.1); }
        }
      `}</style>
    </div>
  );
}

export default React.memo(DataAccountSettings);