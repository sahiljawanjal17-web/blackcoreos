/**
 * =============================================================================
 * assistant/AssistantBrain.js  (v2.0.0 — Pure JavaScript, ES Module)
 * =============================================================================
 * IMPORTANT: This file is plain JavaScript. Save it as AssistantBrain.js
 * (not .jsx). It contains no React components or JSX.
 * =============================================================================
 * The core reasoning engine of the Great Sage assistant. It understands
 * bilingual (Hindi + English) natural commands, queries the application’s
 * internal data, executes safe actions, politely refuses out‑of‑scope
 * requests, and asks for clarification/confirmation based on a three‑tier
 * confidence system.
 *
 * यह ग्रेट सेज सहायक का मुख्य तार्किक इंजन है। यह द्विभाषी प्राकृतिक
 * आदेशों को समझता है, आंतरिक डेटा से जानकारी लेता है, सुरक्षित कार्रवाइयाँ
 * करता है, दायरे से बाहर के अनुरोधों को विनम्रता से अस्वीकार करता है,
 * और त्रि‑स्तरीय विश्वास प्रणाली के आधार पर स्पष्टीकरण/पुष्टि माँगता है。
 *
 * Confidence thresholds:
 *   < 50%  → broad clarification
 *   50‑70% → narrow clarification
 *   > 70%  → confirmation before execution
 *
 * Usage:
 *   import AssistantBrain from './AssistantBrain';
 *   const brain = new AssistantBrain(dataProviders, actionExecutors);
 *   const reply = brain.processCommand(userText);
 */

// -----------------------------------------------------------------------------
// 1. Constants
// -----------------------------------------------------------------------------
const CONFIDENCE_LOW = 0.5;
const CONFIDENCE_MID = 0.7;
const MAX_SHORT_TERM_MEMORY = 6;
const HISTORY_CLEANUP_DAYS = 90;

// -----------------------------------------------------------------------------
// 2. Allowed capabilities
// -----------------------------------------------------------------------------
const CAPABILITY_REGISTRY = [
  'greet',
  'get_time_date',
  'get_change_history',
  'change_theme',
  'change_language',
  'change_font_size',
  'navigate_to',
  'clear_field',
  'update_profile_field',
  'get_security_score',
  'list_devices',
  'get_login_activity',
  'vault_search',
  'vault_create',
  'open_folder',
  'stop',
];

// -----------------------------------------------------------------------------
// 3. Tokeniser & similarity helpers
// -----------------------------------------------------------------------------
function tokenize(text) {
  const stopWords = new Set([
    'kya', 'hai', 'hain', 'ho', 'the', 'aap', 'aapka', 'aapki', 'mujhe', 'mere',
    'mera', 'meri', 'ko', 'se', 'me', 'mein', 'par', 'ke', 'ki', 'ka',
    'the', 'is', 'to', 'too', 'bhi', 'hi', 'kuch', 'kuchh', 'ek', 'woh',
    'what', 'is', 'the', 'my', 'me', 'i', 'you', 'your', 'to', 'please',
  ]);

  return text
    .toLowerCase()
    .replace(/[?.,!]/g, '')
    .split(/\s+/)
    .filter(word => word && !stopWords.has(word))
    .map(word => {
      // crude stemming for Hindi/English verbs
      if (word.endsWith('na')) return word.slice(0, -2);
      if (word.endsWith('ne')) return word.slice(0, -2);
      if (word.endsWith('o')) return word.slice(0, -1);
      return word;
    });
}

function similarity(wordsA, wordsB) {
  const setA = new Set(wordsA);
  const setB = new Set(wordsB);
  const intersection = new Set([...setA].filter(x => setB.has(x)));
  const union = new Set([...setA, ...setB]);
  return union.size === 0 ? 0 : intersection.size / union.size;
}

// -----------------------------------------------------------------------------
// 4. Main class
// -----------------------------------------------------------------------------
class AssistantBrain {
  constructor(dataProviders, actionExecutors) {
    this.data = dataProviders;
    this.actions = actionExecutors;
    this.dialogueHistory = [];
    this.longTermMemory = {};
    this.pendingClarification = null;
    this.pendingConfirmation = null;
  }

  // ===========================================================================
  // Public API
  // ===========================================================================
  processCommand(text) {
    const cleanText = text.trim();

    // 1. Handle pending confirmation
    if (this.pendingConfirmation) {
      return this._handleConfirmation(cleanText);
    }

    // 2. Handle pending clarification
    if (this.pendingClarification) {
      return this._handleClarification(cleanText);
    }

    // 3. Stop commands
    if (this._isStopCommand(cleanText)) {
      this._stopAll();
      return 'ठीक है सर, मैंने सब कुछ रोक दिया। / Alright sir, I have stopped everything.';
    }

    // 4. Tokenise and recognise
    const tokens = tokenize(cleanText);
    const intents = this._recognizeIntents(tokens, cleanText);
    if (intents.length === 0) {
      this._remember(cleanText, 'out_of_scope');
      return this._outOfScopeResponse();
    }

    const top = intents[0];

    // 5. Out‑of‑scope check
    if (!CAPABILITY_REGISTRY.includes(top.intent)) {
      this._remember(cleanText, 'out_of_scope');
      return this._outOfScopeResponse();
    }

    // 6. Three‑tier confidence
    if (top.score < CONFIDENCE_LOW) {
      const possible = intents.slice(0, 3).map(i => i.intent);
      this.pendingClarification = { originalInput: cleanText, possibleIntents: possible };
      return this._buildBroadClarification(possible);
    }

    if (top.score < CONFIDENCE_MID) {
      this.pendingClarification = { originalInput: cleanText, possibleIntents: [top.intent] };
      return this._buildNarrowClarification(top.intent);
    }

    // > 70% → confirmation
    this.pendingConfirmation = { intent: top.intent, params: top.params, originalInput: cleanText };
    return this._buildConfirmationQuestion(top.intent, top.params);
  }

  getGreeting() {
    const hour = new Date().getHours();
    if (hour < 12) return 'सुप्रभात सर / Good morning, sir.';
    if (hour < 17) return 'नमस्ते सर / Good afternoon, sir.';
    return 'शुभ संध्या सर / Good evening, sir.';
  }

  autoCleanupHistory() {
    if (!this.data.getChangeLog) return;
    const log = this.data.getChangeLog();
    if (!Array.isArray(log)) return;
    const cutoff = Date.now() - HISTORY_CLEANUP_DAYS * 24 * 60 * 60 * 1000;
    return log.filter(entry => entry.timestamp >= cutoff);
  }

  // ===========================================================================
  // Intent recognition (returns sorted array of { intent, score, params })
  // ===========================================================================
  _recognizeIntents(tokens, originalText) {
    const patterns = [
      { intent: 'greet', words: ['namaste', 'hello', 'hi', 'hey', 'swagat', 'suprabhat'] },
      { intent: 'get_time_date', words: ['time', 'date', 'samay', 'tarikh', 'din', 'week'] },
      { intent: 'get_change_history', words: ['history', 'itihas', 'kab', 'kitni', 'badlav', 'pahla', 'previous', 'old'] },
      { intent: 'change_theme', words: ['theme', 'dark', 'light', 'system', 'andar', 'kala', 'safed'] },
      { intent: 'change_language', words: ['language', 'bhasha', 'hindi', 'english', 'angreji'] },
      { intent: 'change_font_size', words: ['font', 'size', 'badha', 'chhota', 'bada', 'likhai'] },
      { intent: 'navigate_to', words: ['jao', 'chalo', 'kholo', 'open', 'dikhao', 'settings', 'profile', 'security', 'privacy', 'notifications', 'appearance', 'data'] },
      { intent: 'clear_field', words: ['delete', 'hatao', 'mitao', 'clear', 'nikalo'] },
      { intent: 'update_profile_field', words: ['update', 'badlo', 'change', 'set', 'rakho'] },
      { intent: 'get_security_score', words: ['security', 'score', 'suraksha', 'threat', 'danger'] },
      { intent: 'list_devices', words: ['device', 'upkaran', 'phone', 'laptop'] },
      { intent: 'get_login_activity', words: ['login', 'activity', 'log', 'sign'] },
      { intent: 'vault_search', words: ['vault', 'file', 'folder', 'khojo', 'dhundo'] },
      { intent: 'stop', words: ['ruk', 'stop', 'band', 'bas', 'rahne', 'chor'] },
    ];

    return patterns
      .map(p => ({
        intent: p.intent,
        score: similarity(tokens, p.words),
        params: this._extractParams(p.intent, originalText),
      }))
      .filter(s => s.score > 0)
      .sort((a, b) => b.score - a.score);
  }

  _extractParams(intent, text) {
    const params = {};
    if (intent === 'change_theme') {
      if (/dark|kala|andar/i.test(text)) params.theme = 'dark';
      else if (/light|safed|ujala/i.test(text)) params.theme = 'light';
      else if (/system/i.test(text)) params.theme = 'system';
    }
    if (intent === 'change_language') {
      if (/hindi/i.test(text)) params.language = 'hindi';
      else if (/english|angreji/i.test(text)) params.language = 'english';
    }
    if (intent === 'change_font_size') {
      if (/badha|bada|large/i.test(text)) params.size = 3;
      else if (/chhota|small/i.test(text)) params.size = 1;
      else params.size = 2;
    }
    if (intent === 'navigate_to') {
      const sections = ['profile', 'security', 'privacy', 'notifications', 'appearance', 'data'];
      for (const sec of sections) {
        if (text.toLowerCase().includes(sec)) { params.section = sec; break; }
      }
      if (/username/i.test(text)) params.field = 'username';
      else if (/name/i.test(text)) params.field = 'name';
      else if (/email/i.test(text)) params.field = 'email';
      else if (/password/i.test(text)) params.field = 'password';
    }
    if (intent === 'clear_field') {
      if (/username/i.test(text)) { params.section = 'profile'; params.field = 'username'; }
      else if (/name/i.test(text)) { params.section = 'profile'; params.field = 'name'; }
      else if (/bio/i.test(text)) { params.section = 'profile'; params.field = 'bio'; }
    }
    if (intent === 'get_change_history') {
      if (/username/i.test(text)) params.field = 'username';
      else if (/name/i.test(text)) params.field = 'name';
      else if (/theme/i.test(text)) params.field = 'theme';
      else if (/password/i.test(text)) params.field = 'password';
    }
    return params;
  }

  // ===========================================================================
  // Intent execution
  // ===========================================================================
  _executeIntent(intent, params, originalText) {
    switch (intent) {
      case 'greet':
        return this.getGreeting();
      case 'get_time_date': {
        const now = new Date();
        const time = now.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
        const date = now.toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });
        return `अभी ${time} बजे हैं और आज ${date} है। / It's ${time}, ${date}.`;
      }
      case 'get_change_history': {
        const log = this.data.getChangeLog ? this.data.getChangeLog() : [];
        const field = params.field || 'settings';
        const entries = log.filter(e => (e.fieldName || e.field) === field);
        if (entries.length === 0) return `आपने अभी तक ${field} में कोई बदलाव नहीं किया।`;
        const count = entries.length;
        const first = entries[entries.length - 1];
        const last = entries[0];
        let reply = `आपने ${field} को ${count} बार बदला है।`;
        if (first) reply += ` पहला मान "${first.oldValue || '?'}" था, बाद में "${first.newValue || '?'}" हुआ।`;
        if (last) reply += ` अंतिम बदलाव: "${last.oldValue}" → "${last.newValue}"।`;
        return reply;
      }
      case 'change_theme': {
        if (!params.theme) return 'कृपया बताएँ कौन सी थीम – dark, light, system?';
        this.actions.setTheme(params.theme);
        return `थीम ${params.theme} कर दी गई है।`;
      }
      case 'change_language': {
        if (!params.language) return 'कौन सी भाषा चाहिए – हिंदी या English?';
        this.actions.setLanguage(params.language);
        return `भाषा ${params.language} सेट कर दी गई है।`;
      }
      case 'change_font_size': {
        this.actions.setFontSize(params.size || 2);
        return 'फ़ॉन्ट आकार बदल दिया गया है।';
      }
      case 'navigate_to': {
        if (!params.section) return 'किस सेटिंग पर जाना है?';
        this.actions.navigateTo(params.section, params.field);
        return `${params.section} सेटिंग पर ले जाया गया।`;
      }
      case 'clear_field': {
        if (!params.field) return 'कौन सा फ़ील्ड हटाना है?';
        this.actions.clearField(params.section, params.field);
        return `${params.field} हटा दिया गया है।`;
      }
      case 'get_security_score': {
        const p = this.data.getSecurityProfile ? this.data.getSecurityProfile() : null;
        if (!p) return 'सुरक्षा प्रोफ़ाइल उपलब्ध नहीं है।';
        return `आपका सुरक्षा स्कोर ${p.securityScore}/100 है (${p.threatLevel})।`;
      }
      case 'list_devices': {
        const p = this.data.getSecurityProfile ? this.data.getSecurityProfile() : null;
        const total = (p?.deviceTrust?.trustedCount || 0) + (p?.deviceTrust?.untrustedCount || 0);
        return `कुल ${total} उपकरण जुड़े हैं।`;
      }
      case 'get_login_activity': {
        const p = this.data.getSecurityProfile ? this.data.getSecurityProfile() : null;
        return `हाल ही में ${p?.threats?.unusualActivityCount || 0} संदिग्ध गतिविधियाँ दर्ज हुई हैं।`;
      }
      default:
        return 'मुझे समझ नहीं आया। कृपया दोबारा कहें।';
    }
  }

  // ===========================================================================
  // Clarification & Confirmation helpers
  // ===========================================================================
  _buildBroadClarification(possibleIntents) {
    const names = possibleIntents.map(i => this._intentToPhrase(i)).join(', ');
    return `क्या आपका मतलब इनमें से कुछ था: ${names}? / Did you mean any of these: ${names}?`;
  }
  _buildNarrowClarification(intent) {
    const phrase = this._intentToPhrase(intent);
    return `क्या आप ${phrase} करना चाहते हैं? / Do you want to ${phrase}?`;
  }
  _buildConfirmationQuestion(intent, params) {
    const desc = this._describeAction(intent, params);
    return `मैं ${desc} करने जा रहा हूँ। क्या मैं आगे बढ़ूँ? / I'm about to ${desc}. Shall I proceed?`;
  }

  _handleClarification(userReply) {
    const lower = userReply.toLowerCase().trim();
    const isYes = /^(haan|han|yes|y|ya|sahi|theek|bilkul)/i.test(lower);
    const isNo = /^(na|nahin|no|n|galat|nahi)/i.test(lower);

    if (isYes && this.pendingClarification) {
      const intent = this.pendingClarification.possibleIntents[0];
      this.pendingClarification = null;
      this.pendingConfirmation = { intent, params: {}, originalInput: this.pendingClarification?.originalInput || '' };
      return this._buildConfirmationQuestion(intent, {});
    } else if (isNo) {
      this.pendingClarification = null;
      return 'ठीक है, मैंने अनुरोध रद्द कर दिया। / Okay, I cancelled that. Please tell me again.';
    } else {
      this.pendingClarification = null;
      return 'मुझे अभी भी समझ नहीं आया। कृपया स्पष्ट रूप से बताएँ।';
    }
  }

  _handleConfirmation(userReply) {
    const lower = userReply.toLowerCase().trim();
    const isYes = /^(haan|han|yes|y|ya|sahi|theek|bilkul)/i.test(lower);
    const isNo = /^(na|nahin|no|n|galat|nahi)/i.test(lower);

    if (isYes && this.pendingConfirmation) {
      const { intent, params, originalInput } = this.pendingConfirmation;
      this.pendingConfirmation = null;
      const response = this._executeIntent(intent, params, originalInput);
      this._remember(originalInput, response);
      return response;
    } else if (isNo) {
      this.pendingConfirmation = null;
      return 'ठीक है, मैंने कार्रवाई रद्द कर दी। / Okay, I cancelled the action.';
    } else {
      this.pendingConfirmation = null;
      return 'कृपया हाँ या ना में उत्तर दें। / Please answer yes or no.';
    }
  }

  _intentToPhrase(intent) {
    const map = {
      greet: 'अभिवादन', get_time_date: 'समय/तारीख पूछना', get_change_history: 'परिवर्तन इतिहास देखना',
      change_theme: 'थीम बदलना', change_language: 'भाषा बदलना', change_font_size: 'फ़ॉन्ट आकार बदलना',
      navigate_to: 'सेटिंग पर जाना', clear_field: 'फ़ील्ड हटाना', update_profile_field: 'प्रोफ़ाइल अपडेट करना',
      get_security_score: 'सुरक्षा स्कोर देखना', list_devices: 'उपकरण सूची',
      get_login_activity: 'लॉगिन गतिविधि', vault_search: 'वॉल्ट खोज', stop: 'रोकना',
    };
    return map[intent] || intent;
  }

  _describeAction(intent, params) {
    switch (intent) {
      case 'change_theme': return `थीम को ${params.theme || '?'} मोड में बदलना`;
      case 'change_language': return `भाषा को ${params.language || '?'} पर सेट करना`;
      case 'change_font_size': return 'फ़ॉन्ट आकार बदलना';
      case 'navigate_to': return `${params.section || '?'} सेटिंग पर जाना`;
      case 'clear_field': return `${params.field || '?'} फ़ील्ड हटाना`;
      case 'update_profile_field': return 'प्रोफ़ाइल अपडेट करना';
      default: return this._intentToPhrase(intent);
    }
  }

  _outOfScopeResponse() {
    const replies = [
      'क्षमा करें सर, यह कार्य मेरी क्षमता से बाहर है। मैं केवल इस ऐप की सेटिंग्स और आपकी निजी जानकारी के साथ काम कर सकता हूँ।',
      'माफ़ कीजिए, मैं यह नहीं कर सकता। क्या मैं आपकी किसी सेटिंग में मदद कर सकता हूँ?',
    ];
    return replies[Math.floor(Math.random() * replies.length)];
  }

  // ===========================================================================
  // Memory & helpers
  // ===========================================================================
  _remember(input, output) {
    this.dialogueHistory.push({ input, output, time: Date.now() });
    if (this.dialogueHistory.length > MAX_SHORT_TERM_MEMORY) {
      this.dialogueHistory.shift();
    }
  }

  _isStopCommand(text) {
    const stops = ['ruk', 'ruk jao', 'band karo', 'bas karo', 'rahne do', 'chhod do', 'cancel', 'stop', 'enough'];
    return stops.some(w => text.toLowerCase().includes(w));
  }

  _stopAll() {
    if (this.actions.stopAction) this.actions.stopAction();
    this.pendingClarification = null;
    this.pendingConfirmation = null;
  }

  teachFact(key, value) {
    this.longTermMemory[key] = value;
    return `याद रख लिया: ${key} = ${value}`;
  }

  recallFact(key) {
    return this.longTermMemory[key] || null;
  }
}

export default AssistantBrain;