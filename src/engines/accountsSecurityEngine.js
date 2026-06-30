/**
 * =============================================================================
 * accountsSecurityEngine.js
 * =============================================================================
 * Mock security engine for handling password strength, device trust, 2FA, etc.
 * In a production app, this would integrate with real security services.
 *
 * सुरक्षा engine पासवर्ड strength, device trust, 2FA, आदि को संभालने के लिए।
 * एक production ऐप में, यह real security services के साथ integrate करेगा।
 * =============================================================================
 */

/**
 * Common weak passwords to check against
 * कमजोर पासवर्ड की सूची
 */
const WEAK_PASSWORDS = [
  'password', 'password123', 'admin', 'admin123', '123456',
  '1234567', '12345678', 'qwerty', 'abc123', 'letmein',
  'welcome', 'monkey', '1q2w3e', 'dragon', 'master',
];

/**
 * Validate security data structure
 * सुरक्षा डेटा संरचना को validate करें
 */
export function validateSecurityData(data) {
  if (!data || typeof data !== 'object') {
    return { _error: 'Invalid security data' };
  }

  const errors = {};

  // Basic validation
  if (data.password && typeof data.password !== 'string') {
    errors.password = 'Password must be a string';
  }

  if (data.devices && !Array.isArray(data.devices)) {
    errors.devices = 'Devices must be an array';
  }

  if (data.recentActivities && !Array.isArray(data.recentActivities)) {
    errors.recentActivities = 'Recent activities must be an array';
  }

  return Object.keys(errors).length > 0 ? errors : null;
}

/**
 * Calculate password strength (0-100)
 * पासवर्ड की strength calculate करें (0-100)
 */
export function checkPasswordStrength(password) {
  if (!password || typeof password !== 'string') return 0;

  let strength = 0;

  // Check for common weak passwords
  if (WEAK_PASSWORDS.includes(password.toLowerCase())) {
    return 0; // Blacklisted
  }

  // Length check
  if (password.length >= 8) strength += 20;
  if (password.length >= 12) strength += 10;
  if (password.length >= 16) strength += 10;

  // Character variety
  if (/[a-z]/.test(password)) strength += 15;
  if (/[A-Z]/.test(password)) strength += 15;
  if (/[0-9]/.test(password)) strength += 15;
  if (/[^a-zA-Z0-9]/.test(password)) strength += 15;

  return Math.min(strength, 100);
}

/**
 * Get human-readable password strength label
 * पासवर्ड strength का मानव-पठनीय label प्राप्त करें
 */
export function getPasswordStrengthLabel(strength) {
  if (strength < 30) return 'Weak';
  if (strength < 60) return 'Medium';
  if (strength < 80) return 'Strong';
  return 'Very Strong';
}

/**
 * Analyze device trust from devices array
 * devices array से device trust का विश्लेषण करें
 */
export function analyzeDeviceTrust(devices = []) {
  if (!Array.isArray(devices)) {
    devices = [];
  }

  const trustedCount = devices.filter((d) => d.trusted).length;
  const untrustedCount = devices.filter((d) => !d.trusted).length;
  const totalDevices = devices.length || 1; // Avoid division by zero

  return {
    trustedCount,
    untrustedCount,
    hasUnknownDevice: devices.some((d) => !d.id || d.id === 'unknown'),
    deviceTrustScore: Math.round((trustedCount / totalDevices) * 100),
  };
}

/**
 * Analyze 2FA configuration
 * 2FA कॉन्फ़िगरेशन का विश्लेषण करें
 */
export function analyze2FA(twoFAEnabled = false, backupCodes = []) {
  const hasValidBackupCodes = Array.isArray(backupCodes) && backupCodes.length > 0;

  return {
    isEnabled: !!twoFAEnabled,
    hasValidBackupCodes,
    authLevel: twoFAEnabled ? (hasValidBackupCodes ? 'strong' : 'medium') : 'weak',
  };
}

/**
 * Detect threats from recent activities
 * हाल की गतिविधियों से threats की पहचान करें
 */
export function detectThreatsFromActivities(activities = []) {
  if (!Array.isArray(activities)) {
    activities = [];
  }

  let failedLoginCount = 0;
  let unknownDeviceLoginCount = 0;

  for (const activity of activities) {
    if (activity.type === 'login' && !activity.success) {
      failedLoginCount++;
    }
    if (activity.type === 'login' && activity.deviceId === 'unknown') {
      unknownDeviceLoginCount++;
    }
  }

  return {
    failedLoginCount,
    unknownDeviceLoginCount,
    hasFailedLogins: failedLoginCount > 0,
    hasUnknownDeviceLogin: unknownDeviceLoginCount > 0,
    unusualActivityCount: failedLoginCount + unknownDeviceLoginCount,
  };
}

/**
 * Calculate full security profile
 * पूरी सुरक्षा profile calculate करें
 */
export function calculateSecurityProfile(data) {
  if (!data || typeof data !== 'object') {
    return {
      securityScore: 0,
      threatLevel: 'danger',
      passwordStrength: 0,
      deviceTrust: { trustedCount: 0, untrustedCount: 0, hasUnknownDevice: true, deviceTrustScore: 0 },
      twoFA: { isEnabled: false, hasValidBackupCodes: false, authLevel: 'weak' },
      threats: {
        failedLoginCount: 0,
        unknownDeviceLoginCount: 0,
        hasFailedLogins: false,
        hasUnknownDeviceLogin: false,
        unusualActivityCount: 0,
      },
    };
  }

  const passwordStrength = checkPasswordStrength(data.password || '');
  const deviceTrust = analyzeDeviceTrust(data.devices);
  const twoFA = analyze2FA(data.twoFAEnabled, data.backupCodes);
  const threats = detectThreatsFromActivities(data.recentActivities);

  // Calculate security score (0-100)
  let securityScore = 0;

  // Password: up to 25 points
  securityScore += (passwordStrength / 100) * 25;

  // Device trust: up to 20 points
  securityScore += (deviceTrust.deviceTrustScore / 100) * 20;

  // 2FA: up to 25 points
  if (twoFA.isEnabled) {
    securityScore += twoFA.hasValidBackupCodes ? 25 : 20;
  }

  // No threats: up to 30 points
  if (!threats.hasFailedLogins && !threats.hasUnknownDeviceLogin) {
    securityScore += 30;
  } else {
    securityScore -= threats.unusualActivityCount * 5;
  }

  securityScore = Math.max(0, Math.min(100, Math.round(securityScore)));

  // Determine threat level
  let threatLevel = 'safe';
  if (securityScore < 30) threatLevel = 'danger';
  else if (securityScore < 50) threatLevel = 'warning';
  else if (securityScore < 70) threatLevel = 'caution';

  return {
    securityScore,
    threatLevel,
    passwordStrength,
    deviceTrust,
    twoFA,
    threats,
  };
}

export default {
  validateSecurityData,
  checkPasswordStrength,
  getPasswordStrengthLabel,
  analyzeDeviceTrust,
  analyze2FA,
  detectThreatsFromActivities,
  calculateSecurityProfile,
};
