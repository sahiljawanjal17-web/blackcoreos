// create-settings-files.js
// इस फ़ाइल को अपने प्रोजेक्ट की रूट डायरेक्टरी में सेव करें
// और टर्मिनल में जाकर चलाएँ:  node create-settings-files.js
// यह settings फोल्डर के अंदर सभी ज़रूरी फ़ाइलें बना देगा

const fs = require('fs');
const path = require('path');

// सभी फ़ाइलों की लिस्ट — हर फ़ाइल का पूरा पथ (settings/...)
const files = [
  'settings/shared/ToggleSwitch.jsx',
  'settings/shared/ProgressRing.jsx',
  'settings/shared/StrengthBar.jsx',
  'settings/shared/ConfirmDialog.jsx',
  'settings/shared/ReAuthModal.jsx',
  'settings/hooks/useAutoSave.js',
  'settings/hooks/useSecurityProfile.js',
  'settings/SettingsSidebar.jsx',
  'settings/SettingsTopBar.jsx',
  'settings/SaveIndicator.jsx',
  'settings/sections/ProfileSettings.jsx',
  'settings/sections/SecuritySettings.jsx',
  'settings/sections/PrivacySettings.jsx',
  'settings/sections/NotificationSettings.jsx',
  'settings/sections/AppearanceSettings.jsx',
  'settings/sections/DataAccountSettings.jsx',
  'settings/SettingsPage.jsx',
];

// हर फ़ाइल के लिए: ज़रूरी फोल्डर बनाएँ (अगर न हो), फिर खाली फ़ाइल बनाएँ (अगर पहले से न हो)
for (const filePath of files) {
  const dir = path.dirname(filePath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  if (!fs.existsSync(filePath)) {
    fs.writeFileSync(filePath, '', 'utf8');
    console.log(`✅ Created: ${filePath}`);
  } else {
    console.log(`⏩ Already exists: ${filePath}`);
  }
}

console.log('\n🎉 सभी फ़ाइलें तैयार हैं! अब आप settings फोल्डर में जाकर कोड लिखना शुरू कर सकते हैं।');