/**
 * =============================================================================
 * AccountsIdentityCoreBridge.js  (  v1.0.0  )
 * =============================================================================
 * Stage 2 – Identity / Profile Core Layer
 *
 * उद्देश्य:
 *   यह मॉड्यूल User Profile की Identity से जुड़ी सभी लॉजिक को एक जगह
 *   समेटता है। इसमें Validation, Normalization, Patch Generation और
 *   कुछ अतिरिक्त सहायक फंक्शन शामिल हैं।
 *
 * महत्वपूर्ण:
 *   - यह कोई React Component या Hook नहीं है, बल्कि शुद्ध JavaScript
 *     यूटिलिटी मॉड्यूल है।
 *   - कोई API कॉल, कोई डेटाबेस ऑपरेशन, कोई साइड इफेक्ट नहीं करता।
 *   - सभी फंक्शन Pure हैं – समान इनपुट पर हमेशा समान आउटपुट।
 *
 * लेखक (Engineer) : सीनियर फुल-स्टैक डेवलपर (AI)
 * निर्मित तिथि     : (आज की तारीख)
 * संस्करण          : 1.0.0 (Polished & Production-Ready)
 * =============================================================================
 */


// =============================================================================
// स्थिरांक और कॉन्फ़िगरेशन (Constants & Configuration)
// =============================================================================

/**
 * पहचान से जुड़ी सीमाएँ
 * सभी मान एक जगह परिभाषित हैं ताकि ज़रूरत पड़ने पर आसानी से बदले जा सकें।
 */
const IDENTITY_LIMITS = Object.freeze({
  NAME: {
    MIN_LENGTH: 2,          // नाम की न्यूनतम लंबाई (ट्रिम के बाद)
  },
  USERNAME: {
    MIN_LENGTH_AFTER_AT: 3, // @ के बाद कम से कम अक्षर
    PATTERN: /^[a-zA-Z0-9_-]+$/, // अनुमत अक्षर (कोई स्पेस नहीं)
  },
  BIO: {
    MAX_LENGTH: 300,        // बायो की अधिकतम लंबाई
  },
  TAGS: {
    MAX_COUNT: 10,          // अधिकतम टैग संख्या
  },
  SCORE: {
    MIN: 0,
    MAX: 100,               // स्कोर की सीमा
  },
});

/**
 * आरक्षित यूज़रनेम जो कोई उपयोगकर्ता नहीं चुन सकता
 * (एक साधारण ऐरे, बाद में इसे बाहरी कॉन्फ़िग से लाया जा सकता है)
 */
const RESERVED_USERNAMES = Object.freeze([
  'admin',
  'root',
  'moderator',
  'system',
  'support',
  'owner',
  'superuser',
  'administrator',
  'webmaster',
  'info',
  'contact',
  'help',
]);


// =============================================================================
// आंतरिक सहायक फंक्शन (Internal Helpers)
// =============================================================================

/**
 * किसी मान का प्रकार जाँचता है और यदि वह स्ट्रिंग नहीं है तो false लौटाता है।
 * यह एक छोटी सी उपयोगिता है, बार-बार टाइप चेकिंग से बचने के लिए।
 *
 * @param {*} value - जाँचा जाने वाला मान
 * @returns {boolean}
 */
function isString(value) {
  return typeof value === 'string';
}

/**
 * किसी मान का प्रकार जाँचता है और यदि वह संख्या है और NaN नहीं है तो true।
 *
 * @param {*} value
 * @returns {boolean}
 */
function isValidNumber(value) {
  return typeof value === 'number' && !Number.isNaN(value);
}

/**
 * किसी ऐरे से केवल स्ट्रिंग आइटम लेता है और उन्हें ट्रिम करता है,
 * खाली स्ट्रिंग को हटा देता है।
 *
 * @param {Array} arr
 * @returns {string[]} - साफ़ स्ट्रिंग की नई ऐरे
 */
function filterValidStrings(arr) {
  if (!Array.isArray(arr)) return [];
  return arr
    .filter(item => isString(item))
    .map(s => s.trim())
    .filter(s => s.length > 0);
}

/**
 * एक स्ट्रिंग से केवल स्वीकृत अक्षर (a-z, 0-9, -, _) रखता है,
 * बाकी सभी कैरेक्टर हटा देता है। यह टैग्स और यूज़रनेम के लिए उपयोगी है।
 *
 * @param {string} str
 * @returns {string}
 */
function sanitizeAlphanumeric(str) {
  if (!isString(str)) return '';
  return str.replace(/[^a-zA-Z0-9\-_]/g, '');
}

/**
 * दो मानों की गहराई से तुलना (शैलो नहीं) करता है।
 * फ़िलहाल यह JSON.stringify का उपयोग करता है, जो हमारे सपाट प्रोफ़ाइल
 * ऑब्जेक्ट के लिए पर्याप्त और तेज़ है। यदि भविष्य में अधिक जटिल
 * संरचनाएँ आती हैं तो इसे बदला जा सकता है।
 *
 * @param {*} a
 * @param {*} b
 * @returns {boolean}
 */
function deepEquals(a, b) {
  // तेज़ रेफरेंस चेक
  if (a === b) return true;

  // दोनों ऑब्जेक्ट/अरे होने पर JSON तुलना
  if (
    (typeof a === 'object' && a !== null) ||
    (typeof b === 'object' && b !== null) ||
    Array.isArray(a) ||
    Array.isArray(b)
  ) {
    // null और undefined का विशेष ध्यान
    if (a == null || b == null) return a === b;
    return JSON.stringify(a) === JSON.stringify(b);
  }

  // प्रिमिटिव वैल्यू
  return a === b;
}


// =============================================================================
// 1. फ़ील्ड स्तरीय वैलिडेशन (Field-Level Validators)
// =============================================================================

/**
 * नाम (name) फ़ील्ड को वैलिडेट करता है।
 *
 * नियम:
 *   - आवश्यक फ़ील्ड (undefined या null नहीं होना चाहिए)
 *   - स्ट्रिंग होना चाहिए
 *   - ट्रिम करने के बाद न्यूनतम लंबाई होनी चाहिए
 *
 * @param {string} name - उपयोगकर्ता का नाम
 * @returns {string|null} - एरर संदेश या null (यदि मान्य हो)
 */
export function validateName(name) {
  // अस्तित्व और प्रकार जाँच
  if (name == null) return 'नाम (name) अनिवार्य है।';
  if (!isString(name)) return 'नाम (name) टेक्स्ट होना चाहिए।';

  const trimmed = name.trim();
  if (trimmed.length === 0) return 'नाम (name) खाली नहीं रखा जा सकता।';
  if (trimmed.length < IDENTITY_LIMITS.NAME.MIN_LENGTH) {
    return `नाम कम से कम ${IDENTITY_LIMITS.NAME.MIN_LENGTH} अक्षरों का होना चाहिए।`;
  }

  // सभी जाँच पास
  return null;
}

/**
 * यूज़रनेम (username) फ़ील्ड की वैलिडेशन।
 *
 * नियम:
 *   - आवश्यक
 *   - @ से शुरू होना अनिवार्य
 *   - @ के बाद न्यूनतम अक्षर
 *   - कोई रिक्त स्थान नहीं
 *   - केवल स्वीकृत अक्षर (a-z, A-Z, 0-9, _, -)
 *   - आरक्षित यूज़रनेम में नहीं होना चाहिए
 *
 * @param {string} username
 * @returns {string|null}
 */
export function validateUsername(username) {
  if (username == null) return 'यूज़रनेम (username) अनिवार्य है।';
  if (!isString(username)) return 'यूज़रनेम टेक्स्ट होना चाहिए।';

  const trimmed = username.trim();
  if (trimmed.length === 0) return 'यूज़रनेम खाली नहीं रखा जा सकता।';

  // @ अनिवार्य
  if (!trimmed.startsWith('@')) {
    return 'यूज़रनेम "@" से शुरू होना चाहिए।';
  }

  const namePart = trimmed.slice(1); // @ हटाया
  if (namePart.length < IDENTITY_LIMITS.USERNAME.MIN_LENGTH_AFTER_AT) {
    return `यूज़रनेम (@ के बाद) कम से कम ${IDENTITY_LIMITS.USERNAME.MIN_LENGTH_AFTER_AT} अक्षर का होना चाहिए।`;
  }

  // रिक्त स्थान
  if (/\s/.test(namePart)) {
    return 'यूज़रनेम में रिक्त स्थान (space) नहीं हो सकता।';
  }

  // केवल मान्य अक्षर
  if (!IDENTITY_LIMITS.USERNAME.PATTERN.test(namePart)) {
    return 'यूज़रनेम में केवल अंग्रेजी अक्षर, अंक, अंडरस्कोर (_) और हायफ़न (-) की अनुमति है।';
  }

  // आरक्षित यूज़रनेम
  if (RESERVED_USERNAMES.includes(namePart.toLowerCase())) {
    return `"${namePart}" यूज़रनेम उपलब्ध नहीं है। कृपया कोई अन्य चुनें।`;
  }

  return null;
}

/**
 * ईमेल (email) फ़ील्ड की वैलिडेशन।
 *
 * नियम:
 *   - आवश्यक
 *   - स्ट्रिंग
 *   - मूल ईमेल फ़ॉर्मेट (RFC 5322 सरलीकृत)
 *
 * @param {string} email
 * @returns {string|null}
 */
export function validateEmail(email) {
  if (email == null) return 'ईमेल (email) अनिवार्य है।';
  if (!isString(email)) return 'ईमेल टेक्स्ट होना चाहिए।';

  const trimmed = email.trim().toLowerCase(); // लोअरकेस करके जाँच (आगे चलकर normalize भी करेंगे)
  if (trimmed.length === 0) return 'ईमेल खाली नहीं रखा जा सकता।';

  // व्यापक रूप से स्वीकृत ईमेल रेगेक्स (सबसे आम पैटर्न)
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/i;
  if (!emailRegex.test(trimmed)) {
    return 'कृपया एक मान्य ईमेल पता दर्ज करें (जैसे user@example.com)।';
  }

  // अतिरिक्त: डोमेन में कम से कम एक डॉट के बाद 2+ अक्षर होना
  const parts = trimmed.split('@');
  if (parts.length === 2 && parts[1].lastIndexOf('.') === -1) {
    return 'ईमेल डोमेन में एक मान्य एक्सटेंशन होना चाहिए।';
  }

  return null;
}

/**
 * बायो (bio) फ़ील्ड की वैलिडेशन।
 *
 * नियम:
 *   - वैकल्पिक (null या undefined की अनुमति)
 *   - यदि दिया गया है तो स्ट्रिंग हो
 *   - ट्रिम करने के बाद अधिकतम लंबाई
 *
 * @param {string|null|undefined} bio
 * @returns {string|null}
 */
export function validateBio(bio) {
  if (bio == null) return null; // वैकल्पिक फ़ील्ड

  if (!isString(bio)) return 'बायो (bio) टेक्स्ट होना चाहिए।';

  const trimmed = bio.trim();
  // खाली बायो की अनुमति देना या नहीं, यह व्यावसायिक निर्णय है। हम खाली की अनुमति देते हैं,
  // लेकिन यदि लंबाई सीमा से अधिक है तो एरर देंगे।
  if (trimmed.length > IDENTITY_LIMITS.BIO.MAX_LENGTH) {
    return `बायो अधिकतम ${IDENTITY_LIMITS.BIO.MAX_LENGTH} अक्षरों का हो सकता है।`;
  }

  return null;
}

/**
 * टैग्स (tags) फ़ील्ड की वैलिडेशन।
 *
 * नियम:
 *   - वैकल्पिक
 *   - अगर दिया गया है तो ऐरे होना चाहिए
 *   - ऐरे की लंबाई अधिकतम सीमा से अधिक न हो
 *   - हर तत्व स्ट्रिंग हो और ट्रिम के बाद खाली न हो
 *
 * @param {Array|undefined|null} tags
 * @returns {string|null}
 */
export function validateTags(tags) {
  if (tags == null) return null;

  if (!Array.isArray(tags)) return 'टैग्स (tags) एक सूची (array) होनी चाहिए।';

  if (tags.length > IDENTITY_LIMITS.TAGS.MAX_COUNT) {
    return `अधिकतम ${IDENTITY_LIMITS.TAGS.MAX_COUNT} टैग की अनुमति है।`;
  }

  // प्रत्येक टैग चेक करें
  for (let i = 0; i < tags.length; i++) {
    const tag = tags[i];
    if (!isString(tag)) {
      return `टैग #${i + 1} टेक्स्ट होना चाहिए।`;
    }
    if (tag.trim().length === 0) {
      return `टैग #${i + 1} खाली नहीं हो सकता।`;
    }
  }

  return null;
}

/**
 * स्कोर फ़ील्ड (trustScore, profileStrength आदि) की वैलिडेशन।
 *
 * नियम:
 *   - वैकल्पिक
 *   - यदि दिया गया है तो संख्या हो, NaN नहीं
 *   - 0 से 100 की सीमा में
 *
 * @param {number|undefined|null} value
 * @param {string} fieldName - प्रदर्शन के लिए फ़ील्ड का नाम
 * @returns {string|null}
 */
export function validateScoreField(value, fieldName) {
  if (value == null) return null;

  if (!isValidNumber(value)) {
    return `${fieldName} एक संख्या (number) होनी चाहिए।`;
  }

  if (value < IDENTITY_LIMITS.SCORE.MIN || value > IDENTITY_LIMITS.SCORE.MAX) {
    return `${fieldName} का मान ${IDENTITY_LIMITS.SCORE.MIN} और ${IDENTITY_LIMITS.SCORE.MAX} के बीच होना चाहिए।`;
  }

  return null;
}


// =============================================================================
// 2. मुख्य पहचान वैलिडेशन (Main Identity Validation)
// =============================================================================

/**
 * पूरे प्रोफ़ाइल ऑब्जेक्ट का वैलिडेशन करता है।
 *
 * @param {Object} profile - जाँचा जाने वाला प्रोफ़ाइल ऑब्जेक्ट
 * @returns {Object|null} - यदि कोई एरर नहीं है तो null, अन्यथा
 *   एक ऑब्जेक्ट जिसकी keys फ़ील्ड नाम और values एरर संदेश हैं।
 *   विशेष _error key तब होती है जब पूरा ऑब्जेक्ट ही अमान्य हो।
 */
export function validateIdentity(profile) {
  // अवैध इनपुट की जाँच
  if (profile == null || typeof profile !== 'object') {
    return { _error: 'प्रोफ़ाइल डेटा उपलब्ध नहीं है या अमान्य प्रारूप में है।' };
  }

  /** @type {Object<string, string>} */
  const errors = {};

  // क्रम से हर फ़ील्ड वैलिडेट करें और एरर एकत्रित करें
  const nameErr = validateName(profile.name);
  if (nameErr) errors.name = nameErr;

  const usernameErr = validateUsername(profile.username);
  if (usernameErr) errors.username = usernameErr;

  const emailErr = validateEmail(profile.email);
  if (emailErr) errors.email = emailErr;

  const bioErr = validateBio(profile.bio);
  if (bioErr) errors.bio = bioErr;

  const tagsErr = validateTags(profile.tags);
  if (tagsErr) errors.tags = tagsErr;

  const trustErr = validateScoreField(profile.trustScore, 'trustScore');
  if (trustErr) errors.trustScore = trustErr;

  const strengthErr = validateScoreField(profile.profileStrength, 'profileStrength');
  if (strengthErr) errors.profileStrength = strengthErr;

  // यदि कोई एरर हैं तो उन्हें लौटाएँ, वरना null (शुद्धता का संकेत)
  return Object.keys(errors).length > 0 ? errors : null;
}


// =============================================================================
// 3. पहचान नॉर्मलाइज़ेशन (Identity Normalization)
// =============================================================================

/**
 * दिए गए कच्चे प्रोफ़ाइल ऑब्जेक्ट को साफ़ और मानक रूप में बदलता है।
 * यह मूल ऑब्जेक्ट को कभी संशोधित नहीं करता, हमेशा नया ऑब्जेक्ट लौटाता है।
 *
 * कार्य:
 *   - सभी स्ट्रिंग फ़ील्ड्स को ट्रिम करता है
 *   - ईमेल को लोअरकेस करता है
 *   - टैग्स से डुप्लीकेट हटाता है, खाली टैग हटाता है, लोअरकेस करता है,
 *     स्पेशल कैरेक्टर हटाकर सिर्फ a-z, 0-9, -, _ रखता है
 *   - null/undefined फ़ील्ड्स को आउटपुट में शामिल नहीं करता
 *   - score फ़ील्ड्स को पूर्णांक में बदलता है और 0-100 के बीच सीमित करता है
 *
 * @param {Object} rawProfile - कच्चा प्रोफ़ाइल ऑब्जेक्ट
 * @returns {Object} - नया साफ़ किया हुआ प्रोफ़ाइल ऑब्जेक्ट
 */
export function normalizeIdentity(rawProfile) {
  // गार्ड क्लॉज़
  if (rawProfile == null || typeof rawProfile !== 'object') {
    return {};
  }

  // हम एक नया खाली ऑब्जेक्ट बनाते हैं और सावधानीपूर्वक फ़ील्ड भरते हैं।
  const clean = {};

  // ---- नाम ----
  if (rawProfile.name != null && isString(rawProfile.name)) {
    const trimmed = rawProfile.name.trim();
    if (trimmed.length > 0) {
      clean.name = trimmed;
    }
  }

  // ---- यूज़रनेम ----
  if (rawProfile.username != null && isString(rawProfile.username)) {
    const trimmed = rawProfile.username.trim();
    if (trimmed.length > 0) {
      clean.username = trimmed; // @ सहित स्टोर करें (आगे वैलिडेशन करेगा)
    }
  }

  // ---- ईमेल ----
  if (rawProfile.email != null && isString(rawProfile.email)) {
    const trimmed = rawProfile.email.trim().toLowerCase();
    if (trimmed.length > 0) {
      clean.email = trimmed;
    }
  }

  // ---- बायो ----
  if (rawProfile.bio != null && isString(rawProfile.bio)) {
    const trimmed = rawProfile.bio.trim();
    // खाली बायो को भी रखें? हम नहीं रखते (null से बचने के लिए) – नीति अनुसार बदल सकते हैं
    if (trimmed.length > 0) {
      clean.bio = trimmed;
    }
  }

  // ---- टैग्स ----
  if (rawProfile.tags != null) {
    if (Array.isArray(rawProfile.tags)) {
      // चरण 1: केवल मान्य स्ट्रिंग निकालें और ट्रिम करें
      const validTags = filterValidStrings(rawProfile.tags);
      // चरण 2: हर टैग को साफ करें (लोअरकेस, स्पेशल कैरेक्टर हटाएँ)
      const sanitized = validTags
        .map(tag => sanitizeAlphanumeric(tag.toLowerCase()))
        .filter(tag => tag.length > 0);
      // चरण 3: डुप्लीकेट हटाएँ (Set का उपयोग)
      const uniqueTags = [...new Set(sanitized)];
      if (uniqueTags.length > 0) {
        clean.tags = uniqueTags;
      }
    }
    // यदि टैग्स ऐरे नहीं है तो उसे अनदेखा करें (वैलिडेशन बाद में पकड़ेगा)
  }

  // ---- trustScore ----
  if (rawProfile.trustScore != null) {
    if (isValidNumber(rawProfile.trustScore)) {
      // पूर्णांक में बदलें और क्लैम्प करें
      const clamped = Math.min(
        IDENTITY_LIMITS.SCORE.MAX,
        Math.max(IDENTITY_LIMITS.SCORE.MIN, Math.round(rawProfile.trustScore))
      );
      clean.trustScore = clamped;
    } else {
      // यदि संख्या नहीं है, तो नॉर्मलाइज़ नहीं करते, वैलिडेशन पकड़ेगा।
      // हम rawProfile की वैल्यू नहीं डालते क्योंकि वह गलत प्रकार की हो सकती है।
      // आउटपुट में केवल सही डेटा ही जाना चाहिए। इसलिए छोड़ देते हैं।
    }
  }

  // ---- profileStrength ----
  if (rawProfile.profileStrength != null) {
    if (isValidNumber(rawProfile.profileStrength)) {
      const clamped = Math.min(
        IDENTITY_LIMITS.SCORE.MAX,
        Math.max(IDENTITY_LIMITS.SCORE.MIN, Math.round(rawProfile.profileStrength))
      );
      clean.profileStrength = clamped;
    }
    // अन्यथा अनदेखा
  }

  return clean;
}


// =============================================================================
// 4. सुरक्षित पैच जनरेटर (Safe Patch Builder)
// =============================================================================

/**
 * दो साफ़ प्रोफ़ाइल ऑब्जेक्ट्स की तुलना करके केवल बदले हुए फ़ील्ड्स का
 * एक नया ऑब्जेक्ट बनाता है। यह Reducer या State Update के लिए सुरक्षित है।
 *
 * @param {Object} original - मूल (साफ़ किया हुआ) प्रोफ़ाइल
 * @param {Object} updated - नया (बदला हुआ) प्रोफ़ाइल
 * @returns {Object} - केवल बदले हुए की-वैल्यू पेयर्स
 */
export function buildPatch(original, updated) {
  // अमान्य इनपुट होने पर खाली पैच
  if (original == null || updated == null) return {};

  const patch = {};

  // दोनों ऑब्जेक्ट की सभी कुंजियाँ एकत्रित करें
  const allKeys = new Set([
    ...Object.keys(original),
    ...Object.keys(updated),
  ]);

  for (const key of allKeys) {
    const oldValue = original[key];
    const newValue = updated[key];

    // यदि नई वैल्यू undefined है, तो हम इसे "डिलीट" का अनुरोध मान सकते हैं।
    // अभी हमारी नीति: डिलीट सपोर्ट नहीं, सिर्फ बदलाव।
    // इसलिए हम undefined को छोड़ देते हैं।
    if (newValue === undefined) {
      continue;
    }

    // यदि पुरानी वैल्यू undefined थी (नया फ़ील्ड) या मान बदल गया है
    if (oldValue === undefined || !deepEquals(oldValue, newValue)) {
      // हम नई वैल्यू का एक क्लोन डालते हैं (सुनिश्चित करने के लिए कि म्यूटेशन न हो)
      patch[key] = structuredClone ? structuredClone(newValue) : JSON.parse(JSON.stringify(newValue));
    }
  }

  return patch;
}


// =============================================================================
// 5. सहायक सार्वजनिक फंक्शन (Helper Public Functions)
// =============================================================================

/**
 * प्रोफ़ाइल की पूर्णता प्रतिशत निकालता है।
 * विभिन्न फ़ील्ड्स को अलग-अलग भार दिया जा सकता है, अभी सबका बराबर भार (20%) है।
 *
 * गणना:
 *   - name (20%)   - मौजूद और खाली नहीं
 *   - email (20%)  - मौजूद और खाली नहीं
 *   - username (20%) - मौजूद और खाली नहीं
 *   - bio (20%)    - मौजूद और खाली नहीं
 *   - tags (20%)   - कम से कम एक टैग
 *
 * @param {Object} profile - साफ़ किया हुआ प्रोफ़ाइल ऑब्जेक्ट
 * @returns {number} 0-100 के बीच पूर्णता प्रतिशत
 */
export function getProfileCompleteness(profile) {
  if (profile == null || typeof profile !== 'object') return 0;

  const weights = {
    name: 20,
    email: 20,
    username: 20,
    bio: 20,
    tags: 20,
  };

  let total = 0;

  // स्ट्रिंग फ़ील्ड्स
  const stringFields = ['name', 'email', 'username', 'bio'];
  for (const field of stringFields) {
    const val = profile[field];
    if (val && isString(val) && val.trim().length > 0) {
      total += weights[field] || 0;
    }
  }

  // टैग्स
  if (Array.isArray(profile.tags) && profile.tags.length > 0) {
    total += weights.tags;
  }

  return Math.min(100, Math.max(0, total));
}

/**
 * यह बताता है कि कोई यूज़रनेम (बिना @) आरक्षित सूची में है या नहीं।
 * इनपुट में @ हो तो भी चलेगा।
 *
 * @param {string} username
 * @returns {boolean}
 */
export function isUsernameReserved(username) {
  if (!username || !isString(username)) return false;
  let name = username.trim();
  if (name.startsWith('@')) {
    name = name.slice(1);
  }
  return RESERVED_USERNAMES.includes(name.toLowerCase());
}

/**
 * यह जाँचता है कि क्या प्रोफ़ाइल में कोई बदलाव हुआ है (डीप चेक)।
 * Persistence Engine इसे ऑटो-सेव से पहले बुला सकता है।
 *
 * @param {Object} originalProfile - मूल (या पिछली बार सेव की गई) प्रोफ़ाइल
 * @param {Object} currentProfile - वर्तमान प्रोफ़ाइल
 * @returns {boolean} - true यदि कम से कम एक फ़ील्ड बदला हो
 */
export function isProfileDirty(originalProfile, currentProfile) {
  if (originalProfile == null || currentProfile == null) return false;

  const allKeys = new Set([
    ...Object.keys(originalProfile),
    ...Object.keys(currentProfile),
  ]);

  for (const key of allKeys) {
    if (!deepEquals(originalProfile[key], currentProfile[key])) {
      return true;
    }
  }
  return false;
}

/**
 * बताता है कि किन-किन फ़ील्ड्स के लिए अतिरिक्त सत्यापन (जैसे OTP) आवश्यक है।
 * आमतौर पर तब जब कोई महत्वपूर्ण फ़ील्ड (email, phone) नया सेट हो रहा हो या बदला हो।
 *
 * @param {Object} newProfile - नया प्रोफ़ाइल (साफ़ किया हुआ)
 * @param {Object} [oldProfile] - वैकल्पिक पुराना प्रोफ़ाइल (तुलना के लिए)
 * @returns {Object} फ़ील्ड-वार झंडे
 */
export function getRequiredVerifications(newProfile, oldProfile = null) {
  const verifications = {};

  // ईमेल के लिए OTP आवश्यकता
  if (newProfile?.email) {
    const isNew = !oldProfile || !oldProfile.email;
    const isChanged = oldProfile && oldProfile.email && oldProfile.email !== newProfile.email;
    verifications.email = { needsOTP: isNew || isChanged };
  } else {
    verifications.email = { needsOTP: false };
  }

  // भविष्य में phone आदि जोड़ें

  return verifications;
}
