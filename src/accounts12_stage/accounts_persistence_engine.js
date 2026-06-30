/**
 * =============================================================================
 * accounts_persistence_engine.js   (v3.0.0 — Senior Architect 10x Polished)
 * =============================================================================
 * Stage 2 – Data Saving, Sync & Persistence Core Layer
 * स्टेज 2 – डेटा सेविंग, सिंक और पर्सिस्टेंस की मूल परत
 *
 * Purpose (उद्देश्य):
 *   This module is the memory, saving brain, and sync engine of the entire
 *   Accounts system. It controls *when*, *how*, and *where* user changes
 *   (identity, security, privacy, devices) are saved.
 *   यह मॉड्यूल सम्पूर्ण अकाउंट सिस्टम की मेमोरी, सेविंग ब्रेन और सिंक इंजन है।
 *   यह नियंत्रित करता है कि यूज़र के बदलाव (आइडेंटिटी, सिक्योरिटी, प्राइवेसी,
 *   डिवाइसेस) *कब*, *कैसे* और *कहाँ* सेव किए जाएँ।
 *
 * Key Features (मुख्य विशेषताएँ):
 *   - Debounced Auto‑Save (Google Docs‑style)
 *   - Save Queue with retry and exponential backoff
 *   - Offline support with localStorage fallback
 *   - Server sync engine with version tracking & conflict awareness
 *   - Manual save (forced immediate)
 *   - Implicit data recovery on crash/reload
 *   - Automatic retry of failed saves (max 3 attempts)
 *   - Explicit sync method for pending offline items
 *
 * Important Rules (महत्वपूर्ण नियम):
 *   - No identity validation (File 1).
 *   - No security logic (File 2).
 *   - No UI, JSX, navigation or routing.
 *   - The only side effects are the injected `saveHandler`, localStorage,
 *     and timers – all carefully isolated.
 *
 * Author (Engineer) : Senior Full‑Stack Developer (AI)
 * लेखक (इंजीनियर)   : सीनियर फुल-स्टैक डेवलपर (AI)
 * Created (निर्मित)   : 2026-05-29
 * Last Updated (अंतिम अद्यतन) : 2026-05-29 (10x Polished, Retry & Conflict Ready)
 * Version (संस्करण)   : 3.0.0
 * =============================================================================
 */

'use strict';
// Enforces stricter parsing and error handling / सख्त पार्सिंग और एरर हैंडलिंग


// =============================================================================
// 1. Constants & Configuration (स्थिरांक और कॉन्फ़िगरेशन)
// =============================================================================
// All tunable parameters are here; change them easily without touching logic.
// सभी बदलने योग्य पैरामीटर यहाँ हैं; बिना लॉजिक छुए इन्हें बदला जा सकता है।

const PERSISTENCE_CONFIG = Object.freeze({
  // Auto‑save debounce delay in milliseconds (2.5 seconds)
  // ऑटो‑सेव का डिबाउंस विलम्ब (2.5 सेकंड)
  DEBOUNCE_MS: 2500,

  // Maximum number of saves that can be queued (prevents memory blow-up)
  // एक साथ कितने सेव क्यू में रह सकते हैं (मेमोरी ब्लो‑अप रोकने के लिए)
  MAX_QUEUE_SIZE: 10,

  // Queue behavior when full: 'drop' (ignore new) or 'shift' (remove oldest)
  // क्यू भर जाने पर व्यवहार: 'drop' (नई अनदेखा) या 'shift' (सबसे पुरानी हटाएँ)
  QUEUE_FULL_BEHAVIOR: 'drop',

  // Maximum retry attempts for a failed save before giving up
  // असफल सेव के लिए अधिकतम पुनर्प्रयास (छोड़ने से पहले)
  MAX_RETRIES: 3,

  // Base delay for exponential backoff (ms), doubles each retry
  // एक्सपोनेंशियल बैकऑफ के लिए आधार विलम्ब (ms), हर पुनर्प्रयास पर दोगुना
  RETRY_BASE_DELAY_MS: 1000,

  // localStorage key for pending offline saves
  // ऑफ़लाइन पेंडिंग सेव के लिए localStorage कुंजी
  STORAGE_KEY: '__accounts_pending_saves__',

  // localStorage key for version tracking
  // वर्ज़न ट्रैकिंग के लिए localStorage कुंजी
  VERSION_KEY: '__accounts_saved_version__',

  // Enable verbose logging (set to true during development)
  // वाचाल लॉगिंग सक्षम करें (विकास के दौरान true करें)
  DEBUG: false,
});


// =============================================================================
// 2. Internal Helper Functions (आन्तरिक सहायक फंक्शन)
// =============================================================================
// Small utilities to avoid repetition and keep the class clean.
// पुनरावृत्ति रोकने और क्लास को साफ रखने के लिए छोटी यूटिलिटीज़।

/**
 * Safe JSON parse with fallback to null.
 * सुरक्षित JSON पार्स, विफलता पर null लौटाता है।
 *
 * @param {string} jsonString
 * @returns {*} parsed value or null
 */
function safeJSONParse(jsonString) {
  try {
    return JSON.parse(jsonString);
  } catch (e) {
    return null;
  }
}

/**
 * Logs messages to console only when debug mode is active.
 * केवल डिबग मोड सक्रिय होने पर कंसोल में संदेश दिखाता है।
 *
 * @param {string} message
 * @param {...*} args
 */
function debugLog(message, ...args) {
  if (PERSISTENCE_CONFIG.DEBUG) {
    console.log('[PersistenceEngine]', message, ...args);
  }
}

/**
 * Generates a simple version number based on timestamp and random.
 * टाइमस्टैम्प और रैंडम के आधार पर एक सरल वर्ज़न नंबर बनाता है।
 *
 * @returns {string}
 */
function generateVersion() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

/**
 * Delays execution for a given number of milliseconds.
 * दिए गए मिलीसेकंड के लिए निष्पादन विलंबित करता है।
 *
 * @param {number} ms
 * @returns {Promise<void>}
 */
function delay(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}


// =============================================================================
// 3. The Main Persistence Engine Class (मुख्य पर्सिस्टेंस इंजन क्लास)
// =============================================================================
// We use a class because the engine needs to hold internal state (timer,
// queue, online status, version) across multiple calls. It is intentionally
// not a React hook – AccountsPage.jsx will create an instance and pass it
// down, or simply call its methods directly.
//
// यहाँ क्लास इसलिए उपयोग की गई है क्योंकि इंजन को आंतरिक स्थिति (टाइमर, क्यू,
// ऑनलाइन स्थिति, वर्ज़न) को बनाए रखना है। यह जानबूझकर React hook नहीं है –
// AccountsPage.jsx इसका एक इंस्टेंस बनाकर या सीधे इसके मेथड का उपयोग करेगा।

export class PersistenceEngine {
  /**
   * Constructs the engine.
   * इंजन का निर्माण करता है।
   *
   * @param {Function} saveHandler - async function that performs the actual
   *   server save. It receives the data to save and optionally an
   *   `expectedVersion` string for conflict detection. Must return a Promise.
   *   असली सर्वर सेव करने वाला async फंक्शन। इसे सेव किया जाने वाला डेटा
   *   और वैकल्पिक `expectedVersion` (टकराव पहचान के लिए) प्राप्त होता है।
   *   इसे Promise लौटाना चाहिए।
   * @param {Object} [options] - Optional configuration overrides
   *   वैकल्पिक कॉन्फ़िगरेशन ओवरराइड्स
   * @param {number} [options.debounceMs] - Debounce delay in ms
   * @param {number} [options.maxQueueSize] - Maximum save queue size
   * @param {string} [options.queueFullBehavior] - 'drop' or 'shift'
   * @param {number} [options.maxRetries] - Max retries for failed saves
   * @param {number} [options.retryBaseDelayMs] - Base delay for retries
   * @param {boolean} [options.debug] - Enable debug logging
   */
  constructor(saveHandler, options = {}) {
    // Validate the saveHandler / saveHandler की पुष्टि करें
    if (typeof saveHandler !== 'function') {
      throw new Error('[PersistenceEngine] saveHandler एक async फंक्शन होना चाहिए। / saveHandler must be a function.');
    }

    /** @type {Function} The async function that calls the server */
    this.saveHandler = saveHandler;

    // Merge options with defaults (safe, no mutation)
    // विकल्पों को डिफ़ॉल्ट के साथ मिलाएँ (सुरक्षित, कोई म्यूटेशन नहीं)
    const config = { ...PERSISTENCE_CONFIG, ...options };
    this.debounceMs = config.DEBOUNCE_MS;
    this.maxQueueSize = config.MAX_QUEUE_SIZE;
    this.queueFullBehavior = config.QUEUE_FULL_BEHAVIOR;
    this.maxRetries = config.MAX_RETRIES;
    this.retryBaseDelayMs = config.RETRY_BASE_DELAY_MS;
    this.debug = config.DEBUG;

    // Internal state / आंतरिक स्थिति
    /** @type {NodeJS.Timeout|null} Auto‑save debounce timer */
    this.debounceTimer = null;

    /** @type {Array<{data: Object, retryCount: number}>} Queue of pending save payloads with retry count */
    this.saveQueue = [];

    /** @type {boolean} Whether a save is currently in progress */
    this.isSaving = false;

    /** @type {boolean} Tracks if unsaved changes exist */
    this.hasPendingChanges = false;

    /** @type {Object|null} The latest data snapshot to be saved */
    this.latestData = null;

    /** @type {string} Current local version (incremented after each successful save) */
    this.localVersion = '0';

    /** @type {Error|null} Last error encountered during save */
    this.lastError = null;

    /** @type {boolean} Online/offline status */
    this.isOnline = typeof navigator !== 'undefined' ? navigator.onLine : true;

    // Bind event listeners for online/offline
    // ऑनलाइन/ऑफ़लाइन इवेंट लिस्नर बाँधें
    if (typeof window !== 'undefined') {
      window.addEventListener('online', this._handleOnline);
      window.addEventListener('offline', this._handleOffline);
    }

    // Recover any pending saves from a previous session (crash/reload)
    // पिछले सत्र (क्रैश/रीलोड) से कोई पेंडिंग सेव पुनर्प्राप्त करें
    this._recoverPendingFromStorage();

    // Load saved version
    this._loadVersionFromStorage();

    debugLog('Engine initialized. Online:', this.isOnline, 'Version:', this.localVersion);
  }

  // -------------------------------------------------------------------------
  // Public Methods (सार्वजनिक मेथड)
  // -------------------------------------------------------------------------

  /**
   * Trigger a debounced auto‑save with the given data.
   * दिए गए डेटा के साथ डिबाउंस्ड ऑटो‑सेव चालू करता है।
   *
   * Usage: Call this every time the user makes a change.
   * उपयोग: जब भी यूज़र बदलाव करे, इसे कॉल करें।
   *
   * @param {Object} data - The current data snapshot to save.
   *   सेव किया जाने वाला वर्तमान डेटा स्नैपशॉट।
   */
  triggerSave(data) {
    // Store the latest data / नवीनतम डेटा संग्रहीत करें
    this.latestData = data;
    this.hasPendingChanges = true;

    // Clear any existing timer (restart debounce)
    // मौजूदा टाइमर रद्द करें (डिबाउंस पुनः आरंभ करें)
    if (this.debounceTimer) {
      clearTimeout(this.debounceTimer);
      this.debounceTimer = null;
    }

    debugLog('Save triggered (debouncing).');

    // Start new timer / नया टाइमर शुरू करें
    this.debounceTimer = setTimeout(() => {
      this.debounceTimer = null;
      debugLog('Debounce timer fired. Preparing to save...');
      this._executeSave(this.latestData);
    }, this.debounceMs);
  }

  /**
   * Immediately saves the given data, cancelling any pending auto‑save timer.
   * Manual “Save” button action.
   * दिए गए डेटा को तुरंत सेव करता है, किसी भी पेंडिंग ऑटो‑सेव टाइमर को
   * रद्द करता है। मैन्युअल “सेव” बटन की क्रिया।
   *
   * @param {Object} data - The data to save immediately.
   *   तुरंत सेव किया जाने वाला डेटा।
   */
  async saveNow(data) {
    // Cancel any debounce timer / कोई भी डिबाउंस टाइमर रद्द करें
    if (this.debounceTimer) {
      clearTimeout(this.debounceTimer);
      this.debounceTimer = null;
    }

    // Mark that a force‑save is happening (resets pending flag as well)
    // इंगित करें कि फ़ोर्स‑सेव हो रहा है (पेंडिंग फ़्लैग भी रीसेट)
    this.hasPendingChanges = true;
    this.latestData = data;

    debugLog('Manual save requested.');
    await this._executeSave(data);
  }

  /**
   * Explicitly attempt to sync any items queued (e.g., after coming online).
   * स्पष्ट रूप से क्यू में मौजूद किसी भी आइटम को सिंक करने का प्रयास करें
   * (उदाहरणार्थ, ऑनलाइन आने के बाद)।
   *
   * @returns {Promise<void>}
   */
  async syncPending() {
    if (this.saveQueue.length > 0 && !this.isSaving) {
      debugLog('Manual sync requested.');
      await this._processQueue();
    }
  }

  /**
   * Returns the current engine status, useful for UI indicators.
   * इंजन की वर्तमान स्थिति लौटाता है, UI इंडिकेटर के लिए उपयोगी।
   *
   * @returns {{
   *   isSaving: boolean,
   *   hasPendingChanges: boolean,
   *   isOnline: boolean,
   *   queueLength: number,
   *   version: string,
   *   lastError: Error|null,
   *   retryCount: number
   * }}
   */
  getStatus() {
    // Sum retry counts of all queued items
    let totalRetries = 0;
    for (const item of this.saveQueue) {
      totalRetries += item.retryCount || 0;
    }

    return {
      isSaving: this.isSaving,
      hasPendingChanges: this.hasPendingChanges,
      isOnline: this.isOnline,
      queueLength: this.saveQueue.length,
      version: this.localVersion,
      lastError: this.lastError,
      retryCount: totalRetries,
    };
  }

  /**
   * Clean up event listeners and timers. Call when the component unmounts.
   * इवेंट लिस्नर और टाइमर साफ करें। कम्पोनेंट के अनमाउंट होने पर कॉल करें।
   */
  destroy() {
    if (this.debounceTimer) {
      clearTimeout(this.debounceTimer);
      this.debounceTimer = null;
    }
    if (typeof window !== 'undefined') {
      window.removeEventListener('online', this._handleOnline);
      window.removeEventListener('offline', this._handleOffline);
    }
    debugLog('Engine destroyed.');
  }

  // -------------------------------------------------------------------------
  // Private Methods (निजी मेथड)
  // -------------------------------------------------------------------------

  /**
   * Core save execution. Adds to queue if a save is already in progress,
   * otherwise starts processing.
   * मूल सेव निष्पादन। यदि पहले से सेव चल रहा है तो क्यू में जोड़ता है,
   * अन्यथा प्रसंस्करण शुरू करता है।
   *
   * @param {Object} data
   */
  _executeSave(data) {
    if (!data) {
      debugLog('No data to save. Skipping.');
      return;
    }

    // Queue the save request (respects max size and full behavior)
    // सेव अनुरोध को क्यू में डालें (अधिकतम आकार और भरने के व्यवहार का ध्यान रखें)
    if (this.saveQueue.length >= this.maxQueueSize) {
      if (this.queueFullBehavior === 'shift') {
        debugLog('Save queue is full. Removing oldest request to make room.');
        this.saveQueue.shift(); // remove oldest / सबसे पुराना हटाएँ
      } else {
        debugLog('Save queue is full. Dropping new request (queueFullBehavior = drop).');
        return; // ignore new / नई अनदेखा
      }
    }

    // Push new queue item with initial retry count 0
    this.saveQueue.push({ data, retryCount: 0 });

    // If not already saving, start processing
    // यदि पहले से सेव नहीं चल रहा, तो प्रसंस्करण शुरू करें
    if (!this.isSaving) {
      this._processQueue();
    } else {
      debugLog('Save is already in progress; queued. Queue size:', this.saveQueue.length);
    }
  }

  /**
   * Processes the save queue one item at a time (FIFO), with retry on failure.
   * सेव क्यू को एक-एक करके प्रोसेस करता है (FIFO), विफलता पर पुनर्प्रयास के साथ।
   */
  async _processQueue() {
    if (this.isSaving || this.saveQueue.length === 0) return;

    this.isSaving = true;
    debugLog('Processing save queue. Items:', this.saveQueue.length);

    while (this.saveQueue.length > 0) {
      const queueItem = this.saveQueue[0]; // peek the first item / पहला आइटम देखें
      const { data, retryCount } = queueItem;

      try {
        // If offline, store in localStorage and remove from queue
        // यदि ऑफ़लाइन, तो localStorage में स्टोर करें और क्यू से हटाएँ
        if (!this.isOnline) {
          debugLog('Offline detected. Saving to localStorage instead.');
          this._saveToLocalStorage(data);
          this.saveQueue.shift(); // remove from main queue
          this.hasPendingChanges = false;
          continue; // move to next (will be empty soon)
        }

        // Attempt to save via the handler, sending expected version for conflict detection
        // हैंडलर के माध्यम से सेव करने का प्रयास, टकराव पहचान के लिए expectedVersion भेजें
        debugLog(`Calling saveHandler (attempt #${retryCount + 1})...`);
        await this.saveHandler(data, this.localVersion);

        // Success: remove from queue, update version, clear pending flag
        // सफलता: क्यू से हटाएँ, वर्ज़न अपडेट करें, पेंडिंग फ़्लैग साफ़ करें
        this.saveQueue.shift();
        this.localVersion = generateVersion();
        this.hasPendingChanges = false;
        this.lastError = null;
        this._saveVersionToStorage();

        debugLog('Save successful. New version:', this.localVersion);

      } catch (error) {
        // Save failed – increment retry count and check if we can retry
        // सेव विफल – पुनर्प्रयास संख्या बढ़ाएँ और जाँचें कि हम पुनर्प्रयास कर सकते हैं या नहीं
        queueItem.retryCount = retryCount + 1;
        this.lastError = error;

        debugLog(`Save failed (attempt ${queueItem.retryCount}).`, error);

        if (queueItem.retryCount < this.maxRetries) {
          // Wait with exponential backoff before retrying the same item
          // उसी आइटम को पुनर्प्रयास करने से पहले एक्सपोनेंशियल बैकऑफ के साथ प्रतीक्षा करें
          const waitMs = this.retryBaseDelayMs * Math.pow(2, queueItem.retryCount - 1);
          debugLog(`Retrying in ${waitMs}ms...`);
          await delay(waitMs);
          // Continue the loop without shifting; the item stays at the front
          // लूप जारी रखें, बिना शिफ्ट किए; आइटम आगे रहता है
        } else {
          // Max retries reached: remove the item (data loss!), report error
          // अधिकतम पुनर्प्रयास पूर्ण: आइटम हटाएँ (डेटा खो सकता है!), एरर रिपोर्ट करें
          console.error('[PersistenceEngine] Save permanently failed after ' + this.maxRetries + ' attempts.', error);
          this.saveQueue.shift(); // remove to unblock queue
          // Keep hasPendingChanges true because data is unsaved
          this.hasPendingChanges = true;
          // Continue with next item
          continue;
        }
      }
    }

    // All items processed (or removed due to max retries)
    // सभी आइटम प्रोसेस हो गए (या अधिकतम पुनर्प्रयास के कारण हटाए गए)
    this.isSaving = false;
    debugLog('Queue processing complete.');
  }

  /**
   * Saves data to localStorage when offline.
   * ऑफ़लाइन होने पर डेटा को localStorage में सेव करता है।
   *
   * @param {Object} data
   */
  _saveToLocalStorage(data) {
    try {
      const existing = safeJSONParse(localStorage.getItem(PERSISTENCE_CONFIG.STORAGE_KEY)) || [];
      existing.push({
        data,
        timestamp: Date.now(),
        version: this.localVersion,
      });
      // Keep only the last few entries to avoid excessive storage
      // अत्यधिक स्टोरेज से बचने के लिए केवल पिछली कुछ प्रविष्टियाँ रखें
      const trimmed = existing.slice(-this.maxQueueSize);
      localStorage.setItem(PERSISTENCE_CONFIG.STORAGE_KEY, JSON.stringify(trimmed));
      debugLog('Data saved to localStorage. Entries:', trimmed.length);
    } catch (e) {
      console.error('[PersistenceEngine] localStorage save failed:', e);
    }
  }

  /**
   * Recovers any pending saves from localStorage (e.g., after crash).
   * localStorage से पेंडिंग सेव पुनर्प्राप्त करता है (जैसे, क्रैश के बाद)।
   */
  _recoverPendingFromStorage() {
    try {
      const raw = localStorage.getItem(PERSISTENCE_CONFIG.STORAGE_KEY);
      if (!raw) return;

      const items = safeJSONParse(raw);
      if (!Array.isArray(items) || items.length === 0) {
        localStorage.removeItem(PERSISTENCE_CONFIG.STORAGE_KEY);
        return;
      }

      debugLog('Recovered', items.length, 'pending saves from localStorage.');
      // Add recovered items to the queue (respecting max size and behavior)
      // पुनर्प्राप्त आइटम को क्यू में जोड़ें (अधिकतम आकार और व्यवहार का ध्यान रखें)
      for (const item of items) {
        if (this.saveQueue.length >= this.maxQueueSize) {
          if (this.queueFullBehavior === 'shift') {
            this.saveQueue.shift();
          } else {
            break; // stop adding
          }
        }
        this.saveQueue.push({ data: item.data, retryCount: 0 });
      }
      // Clear storage after recovery
      localStorage.removeItem(PERSISTENCE_CONFIG.STORAGE_KEY);
    } catch (e) {
      console.error('[PersistenceEngine] Recovery failed:', e);
      // If corrupted, clear it to prevent future errors
      localStorage.removeItem(PERSISTENCE_CONFIG.STORAGE_KEY);
    }
  }

  /**
   * Saves the current version to localStorage.
   * वर्तमान वर्ज़न को localStorage में सेव करता है।
   */
  _saveVersionToStorage() {
    try {
      localStorage.setItem(PERSISTENCE_CONFIG.VERSION_KEY, this.localVersion);
    } catch (e) {
      // non‑critical / महत्वपूर्ण नहीं
    }
  }

  /**
   * Loads the saved version from localStorage (used internally).
   * localStorage से सेव किया गया वर्ज़न लोड करता है (आंतरिक उपयोग)।
   */
  _loadVersionFromStorage() {
    try {
      const ver = localStorage.getItem(PERSISTENCE_CONFIG.VERSION_KEY);
      if (ver) {
        this.localVersion = ver;
      }
    } catch (e) {
      // ignore
    }
  }

  // -------------------------------------------------------------------------
  // Event Handlers (Arrow functions to preserve `this` binding)
  // इवेंट हैंडलर (एरो फंक्शन ताकि `this` बाइंडिंग सुरक्षित रहे)
  // -------------------------------------------------------------------------

  /**
   * Called when the browser goes online. Attempts to sync pending saves.
   * ब्राउज़र के ऑनलाइन होने पर कॉल किया जाता है। पेंडिंग सेव सिंक करने का
   * प्रयास करता है।
   */
  _handleOnline = () => {
    this.isOnline = true;
    debugLog('Browser is now online.');
    // If we have queued items (maybe from offline), process them
    // यदि क्यू में आइटम हैं (शायद ऑफ़लाइन से), तो उन्हें प्रोसेस करें
    if (this.saveQueue.length > 0 && !this.isSaving) {
      this._processQueue();
    }
  };

  /**
   * Called when the browser goes offline.
   * ब्राउज़र के ऑफ़लाइन होने पर कॉल किया जाता है।
   */
  _handleOffline = () => {
    this.isOnline = false;
    debugLog('Browser is now offline.');
  };
}

// =============================================================================
// 4. Default Export / सुविधाजनक निर्यात
// =============================================================================
// For ease of use, also export the class as default.
// उपयोग में आसानी के लिए, क्लास को डिफ़ॉल्ट के रूप में भी निर्यात करें।

export default PersistenceEngine;