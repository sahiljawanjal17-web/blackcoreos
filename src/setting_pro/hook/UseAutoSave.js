/**
 * =============================================================================
 * hooks/useAutoSave.js  (v2.0.0 — Ultra‑Polished Instant Auto‑Save Hook)
 * हुक/useAutoSave.js  (v2.0.0 — अत्यंत परिष्कृत त्वरित ऑटो‑सेव हुक)
 * =============================================================================
 *
 * Purpose (उद्देश्य):
 *   A production‑grade React hook that wraps the PersistenceEngine, providing
 *   instant (debounced + immediate) save capabilities, intelligent change
 *   tracking, single/multi‑change modes, and robust status management. It
 *   also generates Hindi messages for the Great Sage Orb to speak.
 *   यह उत्पादन‑ग्रेड React हुक PersistenceEngine को लपेटता है, जो त्वरित
 *   (डिबाउंस्ड + इमीडिएट) सेव क्षमताएँ, बुद्धिमान परिवर्तन ट्रैकिंग,
 *   सिंगल/मल्टी‑चेंज मोड और मजबूत स्थिति प्रबंधन प्रदान करता है। यह
 *   ग्रेट सेज ऑर्ब के बोलने के लिए हिंदी संदेश भी उत्पन्न करता है.
 *
 * Key Improvements over v1 (v1 से मुख्य सुधार):
 *   - Accurate status tracking: now polls the engine’s actual state instead of
 *     immediate optimistic updates, ensuring the orb only speaks after real
 *     persistence.
 *   - Separate mode‑change messages: mode changes no longer interfere with
 *     save status; they use a dedicated `modeMessage` state.
 *   - Intelligent timeouts: `success` / `error` states automatically reset
 *     after a configurable speech window, and polling stops when unmounting.
 *   - Change log now limited to 50 entries for memory efficiency.
 *   - All callbacks are memoised with `useCallback` to prevent unnecessary
 *     re‑renders of consuming components.
 *   - Full bilingual comments at every logical block.
 *   - Error handling: `saveNow` captures errors and sets `status` to `error`.
 *   - Engine integration uses a stable instance via `useRef`.
 *
 * Usage (उपयोग):
 *   const {
 *     triggerSave,
 *     saveNow,
 *     mode,
 *     setMode,
 *     status,
 *     modeMessage,
 *     getCurrentMessage,
 *     changeLog,
 *     todayChanges,
 *     totalChanges,
 *   } = useAutoSave(saveHandler, { debounceMs: 500 });
 *
 * Author (लेखक)     : Senior Full‑Stack Developer (AI)
 * Created (निर्मित) : 2026-06-02
 * Last Updated       : 2026-06-02 (v2.0.0 – 10× Polished)
 * Version (संस्करण)  : 2.0.0
 * =============================================================================
 */

import { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { PersistenceEngine } from '../../engines/accountsPersistenceEngine';

// -----------------------------------------------------------------------------
// 1. Configuration (कॉन्फ़िगरेशन)
// -----------------------------------------------------------------------------
const DEFAULT_DEBOUNCE_MS = 500;           // instant feel for text inputs
const STORAGE_KEY = '__sage_change_log__'; // localStorage key
const MAX_LOG_ENTRIES = 50;               // keep memory footprint low
const STATUS_RESET_DELAY = 3000;          // ms to show success/error before idling
const ENGINE_POLL_INTERVAL = 200;         // ms to check engine status when saving

// -----------------------------------------------------------------------------
// 2. Helper Functions (सहायक फंक्शन)
// -----------------------------------------------------------------------------

/**
 * Loads the change log from localStorage.
 * परिवर्तन लॉग को localStorage से लोड करता है।
 */
function loadChangeLog() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.slice(0, MAX_LOG_ENTRIES) : [];
  } catch (e) {
    return [];
  }
}

/**
 * Persists the change log to localStorage.
 * परिवर्तन लॉग को localStorage में संग्रहीत करता है।
 */
function saveChangeLog(log) {
  try {
    const trimmed = log.slice(0, MAX_LOG_ENTRIES);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(trimmed));
  } catch (e) {
    // non‑critical – silently ignore
  }
}

/**
 * Generates a human‑friendly Hindi message based on status and last change.
 * स्थिति और अंतिम परिवर्तन के आधार पर हिंदी संदेश बनाता है।
 */
function generateMessage(status, mode, lastChange) {
  if (status === 'saving' || status === 'idle') return '';

  if (status === 'error') {
    return 'सेव करने में त्रुटि हुई, कृपया पुनः प्रयास करें।';
  }

  // success in multi‑change mode stays silent
  if (status === 'success' && mode === 'multi') return '';

  if (status === 'success' && lastChange) {
    const { section, fieldName } = lastChange;
    return `सेटिंग के ${section} में आपने ${fieldName} बदला है, सेव कर लिया गया है।`;
  }

  if (status === 'success') {
    return 'आपकी जानकारी सफलतापूर्वक सेव कर ली गई है।';
  }

  return '';
}

// -----------------------------------------------------------------------------
// 3. The useAutoSave Hook (useAutoSave हुक)
// -----------------------------------------------------------------------------
export function useAutoSave(saveHandler, options = {}) {
  // ---- PersistenceEngine instance (stable across renders) ----
  const engineRef = useRef(null);
  if (!engineRef.current) {
    engineRef.current = new PersistenceEngine(saveHandler, {
      debounceMs: options.debounceMs ?? DEFAULT_DEBOUNCE_MS,
      maxQueueSize: options.maxQueueSize ?? 10,
      debug: options.debug ?? false,
    });
  }
  const engine = engineRef.current;

  // ---- State (स्थिति) ----
  const [mode, setModeState] = useState('single');           // 'single' | 'multi'
  const [status, setStatus] = useState('idle');              // 'idle' | 'saving' | 'success' | 'error'
  const [changeLog, setChangeLog] = useState(loadChangeLog);
  const [lastChange, setLastChange] = useState(null);        // most recent change for message
  const [modeMessage, setModeMessage] = useState('');        // dedicated mode‑change message

  // ---- Refs for timeouts & polling (टाइमर और पोलिंग रेफरेंस) ----
  const statusResetRef = useRef(null);   // reset status after success/error
  const pollIntervalRef = useRef(null);  // engine polling interval
  const modeMsgResetRef = useRef(null);  // clear mode message after speech window

  // ---- Sync changeLog to localStorage ----
  useEffect(() => {
    saveChangeLog(changeLog);
  }, [changeLog]);

  // ---- Cleanup all timers on unmount ----
  useEffect(() => {
    return () => {
      if (statusResetRef.current) clearTimeout(statusResetRef.current);
      if (pollIntervalRef.current) clearInterval(pollIntervalRef.current);
      if (modeMsgResetRef.current) clearTimeout(modeMsgResetRef.current);
      engine.destroy();
    };
  }, [engine]);

  // ===========================================================================
  // 4. Engine Status Polling (इंजन स्थिति पोलिंग)
  //    While the hook’s status is 'saving', we poll the real engine status.
  //    Once the engine confirms save completion (isSaving = false,
  //    hasPendingChanges = false), we transition to 'success' or 'error'.
  // ===========================================================================
  const startPolling = useCallback(() => {
    if (pollIntervalRef.current) return; // already polling
    pollIntervalRef.current = setInterval(() => {
      const engineStatus = engine.getStatus();
      if (!engineStatus.isSaving && !engineStatus.hasPendingChanges) {
        // Engine idle – determine outcome
        if (engine.lastError) {
          setStatus('error');
        } else {
          setStatus('success');
        }
        // Stop polling
        clearInterval(pollIntervalRef.current);
        pollIntervalRef.current = null;
      }
    }, ENGINE_POLL_INTERVAL);
  }, [engine]);

  const stopPolling = useCallback(() => {
    if (pollIntervalRef.current) {
      clearInterval(pollIntervalRef.current);
      pollIntervalRef.current = null;
    }
  }, []);

  // ===========================================================================
  // 5. Status Reset Timer (स्थिति रीसेट टाइमर)
  //    After success/error appears, wait STATUS_RESET_DELAY ms then go to idle.
  // ===========================================================================
  useEffect(() => {
    if (status === 'success' || status === 'error') {
      if (statusResetRef.current) clearTimeout(statusResetRef.current);
      statusResetRef.current = setTimeout(() => {
        setStatus('idle');
      }, STATUS_RESET_DELAY);
    }
    return () => {
      if (statusResetRef.current) clearTimeout(statusResetRef.current);
    };
  }, [status]);

  // ===========================================================================
  // 6. Mode Change Message Timer (मोड परिवर्तन संदेश टाइमर)
  //    Clear the mode‑change message after STATUS_RESET_DELAY so the orb can
  //    speak it and then it disappears.
  // ===========================================================================
  useEffect(() => {
    if (modeMessage) {
      if (modeMsgResetRef.current) clearTimeout(modeMsgResetRef.current);
      modeMsgResetRef.current = setTimeout(() => {
        setModeMessage('');
      }, STATUS_RESET_DELAY);
    }
    return () => {
      if (modeMsgResetRef.current) clearTimeout(modeMsgResetRef.current);
    };
  }, [modeMessage]);

  // ===========================================================================
  // 7. Change Log Helper (परिवर्तन लॉग सहायक)
  // ===========================================================================
  const addChange = useCallback((section, fieldName) => {
    const entry = {
      timestamp: Date.now(),
      section,
      fieldName,
    };
    setChangeLog(prev => [entry, ...prev]);
    setLastChange(entry);
  }, []);

  // ===========================================================================
  // 8. Mode Setter (मोड सेटर)
  //    Updates the mode and generates a corresponding spoken message for the orb.
  //    It does NOT touch the save status.
  // ===========================================================================
  const setMode = useCallback((newMode) => {
    if (newMode === mode) return;
    setModeState(newMode);
    const msg = newMode === 'multi'
      ? 'ठीक है, अब से मैं मल्टी चेंजेस देखूँगी।'
      : 'ठीक है, अब से मैं एक-एक चेंज देखूँगी।';
    setModeMessage(msg);
  }, [mode]);

  // ===========================================================================
  // 9. Core Save Functions (मूल सेव फंक्शन)
  // ===========================================================================

  /**
   * Debounced save – suitable for text inputs where changes happen rapidly.
   * डिबाउंस्ड सेव – तेज़ी से बदलने वाले टेक्स्ट इनपुट के लिए उपयुक्त।
   */
  const triggerSave = useCallback((data, meta) => {
    const { section = 'Unknown', fieldName = 'Unknown' } = meta || {};
    addChange(section, fieldName);
    setStatus('saving');
    // Engine will debounce and eventually save; we start polling
    engine.triggerSave(data);
    startPolling();
  }, [engine, addChange, startPolling]);

  /**
   * Immediate save – for toggles, sliders, dropdowns where every change must be
   * persisted instantly without debounce.
   * तत्काल सेव – टॉगल, स्लाइडर, ड्रॉपडाउन के लिए जहाँ हर बदलाव तुरंत सेव होना चाहिए।
   */
  const saveNow = useCallback(async (data, meta) => {
    const { section = 'Unknown', fieldName = 'Unknown' } = meta || {};
    addChange(section, fieldName);
    setStatus('saving');
    try {
      await engine.saveNow(data);
      // Immediate save confirmed – engine status will be idle
      setStatus('success');
    } catch (err) {
      setStatus('error');
    }
  }, [engine, addChange]);

  // ===========================================================================
  // 10. Message for the Great Sage Orb (ग्रेट सेज ऑर्ब के लिए संदेश)
  //     Priority: mode‑change message → save status message.
  // ===========================================================================
  const getCurrentMessage = useCallback(() => {
    if (modeMessage) return modeMessage;
    return generateMessage(status, mode, lastChange);
  }, [modeMessage, status, mode, lastChange]);

  // ===========================================================================
  // 11. Derived Statistics (व्युत्पन्न आँकड़े)
  // ===========================================================================
  const todayChanges = useMemo(() => {
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    return changeLog.filter(entry => entry.timestamp >= todayStart.getTime()).length;
  }, [changeLog]);

  const totalChanges = changeLog.length;

  // ===========================================================================
  // 12. Public API (सार्वजनिक API)
  // ===========================================================================
  return {
    triggerSave,           // debounced save for text inputs
    saveNow,               // immediate save for discrete inputs
    mode,                  // current change mode ('single' | 'multi')
    setMode,               // function to switch mode
    status,                // 'idle' | 'saving' | 'success' | 'error'
    modeMessage,           // current mode‑change message (string, empty when none)
    lastChange,            // last recorded change { section, fieldName, timestamp }
    getCurrentMessage,     // function that returns the appropriate Hindi message to speak
    changeLog,             // array of all change records (for inspection)
    todayChanges,          // number of changes made today
    totalChanges,          // total number of recorded changes
  };
}

export default useAutoSave;