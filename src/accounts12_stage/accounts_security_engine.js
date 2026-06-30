/**
 * =============================================================================
 * accounts_security_engine.js   (v2.0.0 — Senior Architect Polished)
 * =============================================================================
 * Stage 2 – Security & Protection Core Layer
 * स्टेज 2 – सुरक्षा और संरक्षण की मूल परत
 *
 * Purpose (उद्देश्य):
 *   This module centralises all account security intelligence.
 *   यह मॉड्यूल सम्पूर्ण अकाउंट सिक्योरिटी इंटेलिजेंस को एक जगह समेटता है।
 *   It covers Device Trust, Password Strength, Two‑Factor Authentication (2FA),
 *   Threat Detection, and Security Score Calculation.
 *   इसमें Device Trust, Password Strength, Two‑Factor Authentication (2FA),
 *   Threat Detection और Security Score Calculation शामिल हैं।
 *
 * Important Rules (महत्वपूर्ण नियम):
 *   - No side effects; all functions are pure.
 *     कोई साइड इफेक्ट नहीं, सभी फंक्शन Pure हैं।
 *   - No API calls, UI, JSX, or React Dependency.
 *     कोई API कॉल, UI, JSX, या React Dependency नहीं।
 *   - All inputs/outputs are immutable (original data is never mutated).
 *     सभी इनपुट/आउटपुट Immutable हैं (मूल डेटा कभी नहीं बदलता)।
 *   - This module directly provides security decisions and reports to AccountsPage.jsx.
 *     यह मॉड्यूल सीधे AccountsPage.jsx को सुरक्षा‑सम्बन्धी निर्णय और रिपोर्ट प्रदान करता है।
 *
 * Author (Engineer) : Senior Full‑Stack Developer (AI)
 * लेखक (इंजीनियर)   : सीनियर फुल-स्टैक डेवलपर (AI)
 * Created (निर्मित)   : 2026-05-29
 * Last Updated (अंतिम अद्यतन) : 2026-05-29 (Polished Version / पॉलिश्ड वर्ज़न)
 * Version (संस्करण)   : 2.0.0
 * =============================================================================
 */

'use strict';
// Enforces stricter parsing and error handling in JavaScript.
// जावास्क्रिप्ट में सख्त पार्सिंग और एरर हैंडलिंग लागू करता है।


// =============================================================================
// 1. Constants & Configuration (स्थिरांक और कॉन्फ़िगरेशन)
// =============================================================================
// All limits, thresholds, weights, and labels are in one place so they can be tuned easily.
// सभी सीमाएँ, थ्रेशोल्ड, वेटेज और लेबल एक ही स्थान पर; इन्हें बदलना अत्यन्त सरल।

const SECURITY_CONFIG = Object.freeze({
  // Basic password requirements / पासवर्ड की मूलभूत ज़रूरतें
  PASSWORD: {
    MIN_LENGTH: 8,
    MAX_LENGTH: 128,               // upper limit for safety / सुरक्षा कारणों से अधिकतम सीमा
    SCORE: {
      LENGTH_OVER_MIN: 20,         // bonus when length >= MIN_LENGTH / 8 या अधिक होने पर बोनस
      EXTRA_LENGTH_BONUS: 10,      // extra bonus when length >= 12 / 12 से अधिक होने पर अतिरिक्त बोनस
      HAS_UPPERCASE: 15,
      HAS_LOWERCASE: 15,
      HAS_DIGIT: 20,
      HAS_SPECIAL: 20,
      NO_COMMON_PATTERN: 10,
    },
    // Extremely common passwords to reject immediately.
    // अत्यन्त सामान्य पासवर्ड जिन्हें तुरन्त अस्वीकार करना है।
    BLACKLIST: [
      'password', 'password123', '123456', '12345678', 'qwerty',
      'letmein', 'admin', 'welcome', 'monkey', 'dragon',
      'football', 'iloveyou', 'trustno1', 'sunshine', 'princess',
    ],
  },

  // 2FA related settings / 2FA से सम्बंधित सेटिंग्स
  TWO_FA: {
    BACKUP_CODES_MIN_COUNT: 6,
  },

  // Device trust analysis / डिवाइस ट्रस्ट विश्लेषण
  DEVICE: {
    INACTIVE_DAYS_THRESHOLD: 90,   // reserved for future use / भविष्य के लिए आरक्षित
  },

  // Score boundaries for threat levels / थ्रेट लेवल के लिए स्कोर सीमाएँ
  THREAT: {
    DANGER_BELOW: 40,
    WARNING_BELOW: 70,
  },

  // Contribution of each component to total security score (must sum to 100)
  // कुल सुरक्षा स्कोर में प्रत्येक भाग का योगदान (प्रतिशत, कुल 100)
  SCORE_WEIGHTS: Object.freeze({
    PASSWORD_STRENGTH: 40,
    DEVICE_TRUST: 25,
    TWO_FA_STATUS: 20,
    ACTIVITY_SAFETY: 15,
  }),

  // Penalty points deducted for risky activities
  // जोखिम भरी गतिविधियों के लिए काटे जाने वाले अंक
  ACTIVITY_PENALTY: {
    FAILED_LOGIN: 5,               // per failed login / प्रति फेल लॉगिन
    UNKNOWN_DEVICE_LOGIN: 15,      // per unknown device login / प्रति अनजान डिवाइस लॉगिन
  },
});

// Threat levels (Immutable) / खतरे के स्तर (Immutable)
const THREAT_LEVELS = Object.freeze({
  SAFE: 'safe',
  WARNING: 'warning',
  DANGER: 'danger',
});


// =============================================================================
// 2. Internal Helper Functions (आन्तरिक सहायक फंक्शन)
// =============================================================================
// Small utilities to avoid repetition and keep code clean.
// पुनरावृत्ति रोकने और कोड को साफ रखने के लिए छोटी यूटिलिटीज़।

/**
 * Deep equality check between two values.
 * Currently uses JSON.stringify – sufficient for our relatively flat objects.
 * If complexity grows, replace with a robust library.
 *
 * दो मानों की गहरी तुलना।
 * अभी JSON.stringify का प्रयोग – हमारे अपेक्षाकृत सपाट ऑब्जेक्ट के लिए पर्याप्त है।
 * यदि जटिलता बढ़ी तो किसी पुख्ता लाइब्रेरी से बदलें।
 */
function deepEquals(a, b) {
  if (a === b) return true;
  if (a == null || b == null) return a === b;
  if (typeof a !== 'object' || typeof b !== 'object') return a === b;
  return JSON.stringify(a) === JSON.stringify(b);
}

/**
 * Clamps a number between 0 and 100 and converts to integer.
 * Returns 0 for invalid input.
 *
 * किसी संख्या को 0-100 के बीच सीमित करता है और पूर्णांक बनाता है।
 * अमान्य इनपुट पर 0 लौटाता है।
 */
function clampScore(value) {
  if (typeof value !== 'number' || Number.isNaN(value)) return 0;
  return Math.min(100, Math.max(0, Math.round(value)));
}

/**
 * Filters an array to keep only non‑empty trimmed strings.
 *
 * किसी array में से केवल गैर‑खाली स्ट्रिंग निकालता है, ट्रिम करता है।
 */
function filterNonEmptyStrings(arr) {
  if (!Array.isArray(arr)) return [];
  return arr
    .filter(item => typeof item === 'string')
    .map(s => s.trim())
    .filter(s => s.length > 0);
}

/**
 * Safe deep clone, with a fallback to JSON if structuredClone is unavailable.
 *
 * सुरक्षित डीप क्लोन; यदि structuredClone उपलब्ध न हो तो JSON फ़ॉलबैक।
 */
function deepClone(obj) {
  if (typeof structuredClone === 'function') {
    return structuredClone(obj);
  }
  return JSON.parse(JSON.stringify(obj));
}

/**
 * Safely trims a string; returns empty string for null/undefined.
 *
 * दी गई स्ट्रिंग को सुरक्षित रूप से ट्रिम करता है; null/undefined पर खाली स्ट्रिंग।
 */
function safeTrim(str) {
  if (typeof str !== 'string') return '';
  return str.trim();
}


// =============================================================================
// 3. Field‑Level Validators (फ़ील्ड-स्तरीय वैलिडेशन)
// =============================================================================
// Each validator returns an error string or null (meaning valid).
// हर वैलिडेटर एक एरर स्ट्रिंग या null लौटाता है (जो मान्य होने का संकेत है)।

/**
 * Password validation – checks length, type, and blacklist.
 * पासवर्ड वैलिडेशन – लम्बाई, प्रकार और ब्लैकलिस्ट जाँच सहित।
 */
function validatePassword(password) {
  if (password == null) return 'पासवर्ड अनिवार्य है। / Password is required.';
  if (typeof password !== 'string') return 'पासवर्ड टेक्स्ट होना चाहिए। / Password must be text.';

  const trimmed = password.trim();
  if (trimmed.length === 0) return 'पासवर्ड खाली नहीं हो सकता। / Password cannot be empty.';
  if (trimmed.length < SECURITY_CONFIG.PASSWORD.MIN_LENGTH) {
    return `पासवर्ड की न्यूनतम लम्बाई ${SECURITY_CONFIG.PASSWORD.MIN_LENGTH} अक्षर होनी चाहिए। / Minimum password length is ${SECURITY_CONFIG.PASSWORD.MIN_LENGTH} characters.`;
  }
  if (trimmed.length > SECURITY_CONFIG.PASSWORD.MAX_LENGTH) {
    return `पासवर्ड ${SECURITY_CONFIG.PASSWORD.MAX_LENGTH} अक्षरों से अधिक लम्बा नहीं हो सकता। / Password cannot be longer than ${SECURITY_CONFIG.PASSWORD.MAX_LENGTH} characters.`;
  }
  // Check extremely common passwords / अति सामान्य पासवर्ड चेक
  if (SECURITY_CONFIG.PASSWORD.BLACKLIST.includes(trimmed.toLowerCase())) {
    return 'यह पासवर्ड बहुत सामान्य है, कृपया कोई सुरक्षित पासवर्ड चुनें। / This password is too common; please choose a stronger one.';
  }
  return null;
}

/**
 * Devices field validation.
 * Each device must have an id (string, required); name is optional but must be a string if present.
 *
 * devices फ़ील्ड की वैलिडेशन।
 * हर डिवाइस में id (स्ट्रिंग, अनिवार्य) और name (स्ट्रिंग, वैकल्पिक) होना चाहिए।
 */
function validateDevices(devices) {
  if (devices == null) return null; // optional / वैकल्पिक
  if (!Array.isArray(devices)) return 'डिवाइस सूची (devices) एक array होनी चाहिए। / Devices must be an array.';

  for (let i = 0; i < devices.length; i++) {
    const d = devices[i];
    if (d == null || typeof d !== 'object') {
      return `डिवाइस #${i + 1} एक ऑब्जेक्ट होना चाहिए। / Device #${i + 1} must be an object.`;
    }
    if (typeof d.id !== 'string' || d.id.trim().length === 0) {
      return `डिवाइस #${i + 1} में id (स्ट्रिंग) आवश्यक है। / Device #${i + 1} requires a valid id (string).`;
    }
    // name is optional, but if provided it must be a string
    if (d.name !== undefined && typeof d.name !== 'string') {
      return `डिवाइस #${i + 1} का name टेक्स्ट होना चाहिए। / Device #${i + 1} name must be text.`;
    }
  }
  return null;
}

/**
 * twoFAEnabled validation (boolean)
 * twoFAEnabled की वैलिडेशन (बूलियन)
 */
function validateTwoFAEnabled(value) {
  if (value == null) return '2FA स्थिति (twoFAEnabled) अनिवार्य है। / twoFAEnabled is required.';
  if (typeof value !== 'boolean') return 'twoFAEnabled true या false होना चाहिए। / twoFAEnabled must be true or false.';
  return null;
}

/**
 * backupCodes validation – required only if 2FA is enabled.
 * backupCodes की वैलिडेशन – 2FA सक्षम होने पर अनिवार्य।
 */
function validateBackupCodes(codes, twoFAEnabled) {
  if (!twoFAEnabled) return null; // not required when 2FA is off / 2FA बंद तो ज़रूरी नहीं

  if (!Array.isArray(codes)) {
    return '2FA सक्षम होने पर backupCodes एक array होनी चाहिए। / When 2FA is enabled, backupCodes must be an array.';
  }

  const validCodes = codes.filter(c => typeof c === 'string' && c.trim().length > 0);
  if (validCodes.length < SECURITY_CONFIG.TWO_FA.BACKUP_CODES_MIN_COUNT) {
    return `कम से कम ${SECURITY_CONFIG.TWO_FA.BACKUP_CODES_MIN_COUNT} बैकअप कोड आवश्यक हैं। / At least ${SECURITY_CONFIG.TWO_FA.BACKUP_CODES_MIN_COUNT} backup codes are required.`;
  }
  // (optional) check minimum length of each code / (वैकल्पिक) हर कोड की न्यूनतम लम्बाई जाँचें
  for (let i = 0; i < validCodes.length; i++) {
    if (validCodes[i].trim().length < 6) {
      return `बैकअप कोड #${i + 1} कम से कम 6 अक्षर का होना चाहिए। / Backup code #${i + 1} must be at least 6 characters.`;
    }
  }
  return null;
}

/**
 * recentActivities validation – optional, but if present must be an array.
 * recentActivities की वैलिडेशन – वैकल्पिक, लेकिन अगर हो तो array होनी चाहिए।
 */
function validateRecentActivities(activities) {
  if (activities == null) return null;
  if (!Array.isArray(activities)) return 'recentActivities एक array होनी चाहिए। / recentActivities must be an array.';
  // No deeper check here; just type validation.
  return null;
}


// =============================================================================
// 4. Main Security Data Validator (मुख्य सुरक्षा डेटा वैलिडेशन)
// =============================================================================

/**
 * Validates the entire security data object.
 * पूरे सुरक्षा डेटा ऑब्जेक्ट की वैलिडेशन करता है।
 *
 * @param {Object} securityData - { password, devices?, twoFAEnabled, backupCodes?, recentActivities? }
 * @returns {Object|null} - error object or null if valid / एरर ऑब्जेक्ट या null (यदि सभी सही)
 */
export function validateSecurityData(securityData) {
  if (securityData == null || typeof securityData !== 'object') {
    return { _error: 'सुरक्षा डेटा उपलब्ध नहीं है या अमान्य प्रारूप में है। / Security data is missing or in invalid format.' };
  }

  const errors = {};

  const pwdErr = validatePassword(securityData.password);
  if (pwdErr) errors.password = pwdErr;

  const devicesErr = validateDevices(securityData.devices);
  if (devicesErr) errors.devices = devicesErr;

  const twoFAErr = validateTwoFAEnabled(securityData.twoFAEnabled);
  if (twoFAErr) errors.twoFAEnabled = twoFAErr;

  const backupErr = validateBackupCodes(securityData.backupCodes, securityData.twoFAEnabled);
  if (backupErr) errors.backupCodes = backupErr;

  const activityErr = validateRecentActivities(securityData.recentActivities);
  if (activityErr) errors.recentActivities = activityErr;

  return Object.keys(errors).length > 0 ? errors : null;
}


// =============================================================================
// 5. Device Security System (डिवाइस सिक्योरिटी सिस्टम)
// =============================================================================

/**
 * Checks if a device is trusted based on its `trusted` flag.
 * किसी डिवाइस के `trusted` फ़्लैग के आधार पर बताता है कि वह विश्वसनीय है या नहीं।
 *
 * @param {Object} device
 * @returns {boolean}
 */
export function isDeviceTrusted(device) {
  if (!device || typeof device !== 'object') return false;
  return device.trusted === true;
}

/**
 * Removes a device from the list by id (revoke) – returns a new array.
 * डिवाइस सूची से किसी डिवाइस को id द्वारा हटाना (revoke) – नई array लौटाता है।
 *
 * @param {Object[]} devices
 * @param {string} deviceId
 * @returns {Object[]}
 */
export function revokeDevice(devices, deviceId) {
  if (!Array.isArray(devices)) return [];
  if (typeof deviceId !== 'string') return [...devices];
  return devices.filter(d => d.id !== deviceId);
}

/**
 * Analyzes the entire device list and returns a trust report.
 * पूरी डिवाइस सूची का विश्लेषण कर एक रिपोर्ट देता है।
 *
 * @param {Object[]} devices
 * @returns {{ trustedCount: number, untrustedCount: number, hasUnknownDevice: boolean, deviceTrustScore: number }}
 */
export function analyzeDeviceTrust(devices) {
  if (!Array.isArray(devices) || devices.length === 0) {
    return {
      trustedCount: 0,
      untrustedCount: 0,
      hasUnknownDevice: true,   // no device = unknown risk / कोई डिवाइस नहीं = अनजाना जोखिम
      deviceTrustScore: 0,
    };
  }

  let trustedCount = 0;
  for (const device of devices) {
    if (isDeviceTrusted(device)) trustedCount++;
  }
  const untrustedCount = devices.length - trustedCount;
  const score = devices.length === 0 ? 0 : Math.round((trustedCount / devices.length) * 100);

  return {
    trustedCount,
    untrustedCount,
    hasUnknownDevice: untrustedCount > 0,
    deviceTrustScore: clampScore(score),
  };
}


// =============================================================================
// 6. Password Strength Engine (पासवर्ड स्ट्रेंथ इंजन)
// =============================================================================

/**
 * Calculates password strength score (0‑100).
 * Blacklisted passwords receive a score of 0.
 *
 * पासवर्ड की मजबूती का स्कोर (0‑100) निकालता है।
 * ब्लैकलिस्टेड पासवर्ड को सीधे 0 स्कोर दिया जाता है।
 *
 * @param {string} password
 * @returns {number}
 */
export function checkPasswordStrength(password) {
  if (typeof password !== 'string' || password.trim().length === 0) return 0;

  const pwd = safeTrim(password);

  // Blacklisted password → score 0 / ब्लैकलिस्टेड पासवर्ड → स्कोर 0
  if (SECURITY_CONFIG.PASSWORD.BLACKLIST.includes(pwd.toLowerCase())) {
    return 0;
  }

  let score = 0;
  const cfg = SECURITY_CONFIG.PASSWORD.SCORE;

  // Minimum length bonus / न्यूनतम लम्बाई बोनस
  if (pwd.length >= SECURITY_CONFIG.PASSWORD.MIN_LENGTH) {
    score += cfg.LENGTH_OVER_MIN;
  }
  // Extra length bonus (12+ characters) / अतिरिक्त लम्बाई बोनस (12+ अक्षर)
  if (pwd.length >= 12) {
    score += cfg.EXTRA_LENGTH_BONUS || 10;
  }

  if (/[A-Z]/.test(pwd)) score += cfg.HAS_UPPERCASE;
  if (/[a-z]/.test(pwd)) score += cfg.HAS_LOWERCASE;
  if (/[0-9]/.test(pwd)) score += cfg.HAS_DIGIT;
  if (/[^A-Za-z0-9]/.test(pwd)) score += cfg.HAS_SPECIAL;

  // No common pattern like "123456", "password", etc.
  const commonRegex = /^(password|123456|qwerty|letmein|admin|welcome|abc123)/i;
  if (!commonRegex.test(pwd)) {
    score += cfg.NO_COMMON_PATTERN;
  }

  return clampScore(score);
}

/**
 * Returns a label for the given strength score: 'Strong', 'Medium', 'Weak'
 * स्कोर के आधार पर लेबल: 'मजबूत', 'मध्यम', 'कमजोर'
 *
 * @param {number} score
 * @returns {string}
 */
export function getPasswordStrengthLabel(score) {
  if (score >= 70) return 'मजबूत (Strong)';
  if (score >= 40) return 'मध्यम (Medium)';
  return 'कमजोर (Weak)';
}


// =============================================================================
// 7. Two‑Factor Authentication (2FA) Logic (टू-फैक्टर ऑथेंटिकेशन लॉजिक)
// =============================================================================

/**
 * Analyzes 2FA status and backup codes.
 * 2FA स्थिति और बैकअप कोड का विश्लेषण करता है।
 *
 * @param {boolean} twoFAEnabled
 * @param {string[]} backupCodes
 * @returns {{ isEnabled: boolean, hasValidBackupCodes: boolean, authLevel: string }}
 */
export function analyze2FA(twoFAEnabled, backupCodes) {
  const isEnabled = twoFAEnabled === true;
  let hasValidBackupCodes = false;

  if (isEnabled && Array.isArray(backupCodes)) {
    const valid = filterNonEmptyStrings(backupCodes);
    hasValidBackupCodes = valid.length >= SECURITY_CONFIG.TWO_FA.BACKUP_CODES_MIN_COUNT;
  }

  const authLevel = (isEnabled && hasValidBackupCodes) ? 'strong' : 'weak';

  return { isEnabled, hasValidBackupCodes, authLevel };
}


// =============================================================================
// 8. Threat Detection Engine (थ्रेट डिटेक्शन इंजन)
// =============================================================================

/**
 * Detects suspicious patterns from recent activities.
 * हाल की गतिविधियों (recentActivities) से संदिग्ध पैटर्न पहचानता है।
 *
 * @param {Array} activities - each object should contain { type, success, deviceTrusted?, ... }
 * @returns {{ failedLoginCount: number, unknownDeviceLoginCount: number, hasFailedLogins: boolean, hasUnknownDeviceLogin: boolean, unusualActivityCount: number }}
 */
export function detectThreatsFromActivities(activities) {
  if (!Array.isArray(activities) || activities.length === 0) {
    return {
      failedLoginCount: 0,
      unknownDeviceLoginCount: 0,
      hasFailedLogins: false,
      hasUnknownDeviceLogin: false,
      unusualActivityCount: 0,
    };
  }

  let failedLogins = 0;
  let unknownDeviceLogins = 0;

  for (const act of activities) {
    if (act && typeof act === 'object') {
      // Failed login attempt / फेल लॉगिन प्रयास
      if (act.type === 'login' && act.success === false) failedLogins++;
      // Login from an untrusted device / अनजान डिवाइस से लॉगिन
      if (act.type === 'login' && act.deviceTrusted === false) unknownDeviceLogins++;
    }
  }

  return {
    failedLoginCount: failedLogins,
    unknownDeviceLoginCount: unknownDeviceLogins,
    hasFailedLogins: failedLogins > 2,
    hasUnknownDeviceLogin: unknownDeviceLogins > 0,
    unusualActivityCount: failedLogins + unknownDeviceLogins,
  };
}


// =============================================================================
// 9. Security Score Calculation Engine (सिक्योरिटी स्कोर कैलकुलेशन इंजन)
// =============================================================================

/**
 * Builds a comprehensive security profile – the heart of File 2.
 * सम्पूर्ण सुरक्षा प्रोफ़ाइल तैयार करता है – यह File 2 का हृदय है।
 *
 * @param {Object} securityData - raw security data / कच्चा सुरक्षा डेटा
 * @returns {Object} detailed security profile / विस्तृत सुरक्षा प्रोफ़ाइल
 */
export function calculateSecurityProfile(securityData) {
  // Safe defaults when data is missing / डेटा न होने पर सुरक्षित डिफ़ॉल्ट
  if (!securityData || typeof securityData !== 'object') {
    return {
      passwordStrength: 0,
      passwordLabel: 'कमजोर (Weak)',
      deviceTrust: { trustedCount: 0, untrustedCount: 0, hasUnknownDevice: true, deviceTrustScore: 0 },
      twoFA: { isEnabled: false, hasValidBackupCodes: false, authLevel: 'weak' },
      threats: { failedLoginCount: 0, unknownDeviceLoginCount: 0, hasFailedLogins: false, hasUnknownDeviceLogin: false, unusualActivityCount: 0 },
      securityScore: 0,
      threatLevel: THREAT_LEVELS.DANGER,
    };
  }

  // 1. Password assessment / पासवर्ड आकलन
  const passwordStrength = checkPasswordStrength(securityData.password || '');
  const passwordLabel = getPasswordStrengthLabel(passwordStrength);

  // 2. Device trust / डिवाइस ट्रस्ट
  const deviceTrust = analyzeDeviceTrust(securityData.devices || []);

  // 3. 2FA / दो-स्तरीय प्रमाणीकरण
  const twoFA = analyze2FA(securityData.twoFAEnabled, securityData.backupCodes);

  // 4. Activity risk / गतिविधि जोखिम
  const threats = detectThreatsFromActivities(securityData.recentActivities || []);

  // 5. Activity safety score (start from 100, then subtract penalties)
  //    गतिविधि सुरक्षा स्कोर (100 से शुरू, फिर पेनल्टी घटाएँ)
  let activitySafetyScore = 100;
  const penaltyCfg = SECURITY_CONFIG.ACTIVITY_PENALTY;
  activitySafetyScore -= threats.failedLoginCount * penaltyCfg.FAILED_LOGIN;
  activitySafetyScore -= threats.unknownDeviceLoginCount * penaltyCfg.UNKNOWN_DEVICE_LOGIN;
  activitySafetyScore = clampScore(activitySafetyScore);

  // 6. Weighted total score / भारित कुल स्कोर
  const weights = SECURITY_CONFIG.SCORE_WEIGHTS;
  const weighted =
    (passwordStrength * weights.PASSWORD_STRENGTH) / 100 +
    (deviceTrust.deviceTrustScore * weights.DEVICE_TRUST) / 100 +
    (twoFA.isEnabled ? weights.TWO_FA_STATUS : 0) +
    (activitySafetyScore * weights.ACTIVITY_SAFETY) / 100;

  const finalScore = clampScore(weighted);

  // 7. Threat level / खतरे का स्तर
  let threatLevel;
  if (finalScore < SECURITY_CONFIG.THREAT.DANGER_BELOW) threatLevel = THREAT_LEVELS.DANGER;
  else if (finalScore < SECURITY_CONFIG.THREAT.WARNING_BELOW) threatLevel = THREAT_LEVELS.WARNING;
  else threatLevel = THREAT_LEVELS.SAFE;

  return {
    passwordStrength,
    passwordLabel,
    deviceTrust,
    twoFA,
    threats,
    activitySafetyScore,
    securityScore: finalScore,
    threatLevel,
  };
}


// =============================================================================
// 10. Safe Security Patch Builder (सुरक्षित पैच बिल्डर)
// =============================================================================

/**
 * Generates a patch object containing only changed fields for security settings.
 * Only includes fields that have actually changed; uses deep clone to avoid mutation.
 *
 * सुरक्षा सेटिंग्स के लिए पैच जनरेटर।
 * केवल उन्हीं फ़ील्ड्स को शामिल करता है जो बदले हैं; म्यूटेशन से बचने के लिए डीप क्लोन करता है।
 *
 * @param {Object} originalSecurity
 * @param {Object} updatedSecurity
 * @returns {Object}
 */
export function buildSecurityPatch(originalSecurity, updatedSecurity) {
  if (!originalSecurity || !updatedSecurity) return {};

  const patch = {};
  const allKeys = new Set([
    ...Object.keys(originalSecurity),
    ...Object.keys(updatedSecurity),
  ]);

  for (const key of allKeys) {
    const oldVal = originalSecurity[key];
    const newVal = updatedSecurity[key];

    if (newVal === undefined) continue;   // we do not treat undefined as deletion / हटाने का अनुरोध नहीं मानते
    if (!deepEquals(oldVal, newVal)) {
      patch[key] = deepClone(newVal);
    }
  }

  return patch;
}


// =============================================================================
// 11. Convenience Unified Function (सुविधाजनक एकीकृत फंक्शन)
// =============================================================================

/**
 * Validates and builds a security profile in one call for AccountsPage.jsx.
 * AccountsPage.jsx के लिए एक ही कॉल में वैलिडेशन और प्रोफाइल निर्माण।
 *
 * @param {Object} securityData
 * @returns {{ valid: boolean, errors?: Object, profile?: Object }}
 */
export function processSecurityData(securityData) {
  const errors = validateSecurityData(securityData);
  if (errors) {
    return { valid: false, errors };
  }
  const profile = calculateSecurityProfile(securityData);
  return { valid: true, profile };
}