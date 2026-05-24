import { createContext, useContext, useEffect, useState } from "react";
import { defaultSettings, normalizeSettingsShape } from "./settingsShape";

// Create context
const SettingsContext = createContext(null);

// Storage key
const SETTINGS_STORAGE_KEY = "devcloud_settings";

// Provider component
export function SettingsProvider({ children }) {
  const [settings, setSettings] = useState(() => normalizeSettingsShape(defaultSettings));
  const [isLoaded, setIsLoaded] = useState(false);
  const [unsavedChanges, setUnsavedChanges] = useState(false);

  // Load settings from localStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem(SETTINGS_STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored || "{}");
        setSettings(normalizeSettingsShape(parsed));
      } else {
        setSettings(normalizeSettingsShape(defaultSettings));
      }
    } catch (error) {
      console.error("Failed to load settings:", error);
      setSettings(normalizeSettingsShape(defaultSettings));
    } finally {
      setIsLoaded(true);
    }
  }, []);

  // Save settings to localStorage whenever they change
  useEffect(() => {
    if (isLoaded) {
      try {
        localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
      } catch (error) {
        console.error("Failed to save settings:", error);
      }
    }
  }, [settings, isLoaded]);

  // Update a single setting
  const updateSetting = (key, value) => {
    setSettings((prev) => ({
      ...prev,
      [key]: value,
    }));
    setUnsavedChanges(true);
  };

  // Update nested setting
  const updateNestedSetting = (section, key, value) => {
    setSettings((prev) => ({
      ...prev,
      [section]: {
        ...prev[section],
        [key]: value,
      },
    }));
    setUnsavedChanges(true);
  };

  // Update multiple settings at once
  const updateSettings = (updates) => {
    setSettings((prev) => ({ ...prev, ...updates }));
    setUnsavedChanges(true);
  };

  // Save all settings (explicit save)
  const saveSettings = () => {
    try {
      localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
      setUnsavedChanges(false);
      return true;
    } catch (error) {
      console.error("Failed to save settings:", error);
      return false;
    }
  };

  // Cancel unsaved changes
  const cancelChanges = () => {
    try {
      const stored = localStorage.getItem(SETTINGS_STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored || "{}");
        setSettings(normalizeSettingsShape(parsed));
      } else {
        setSettings(normalizeSettingsShape(defaultSettings));
      }
      setUnsavedChanges(false);
    } catch (error) {
      console.error("Failed to cancel changes:", error);
    }
  };

  // Reset to defaults
  const resetToDefaults = (section = null) => {
    if (section) {
      setSettings((prev) => {
        const next = {
          ...prev,
          [section]: defaultSettings[section],
        };
        return normalizeSettingsShape(next);
      });
    } else {
      setSettings(normalizeSettingsShape(defaultSettings));
    }
    setUnsavedChanges(true);
  };

  // Reset all settings
  const resetAllSettings = () => {
    setSettings(normalizeSettingsShape(defaultSettings));
    setUnsavedChanges(false);
    localStorage.removeItem(SETTINGS_STORAGE_KEY);
  };

  // Export settings as JSON
  const exportSettings = () => {
    const dataStr = JSON.stringify(settings, null, 2);
    const dataBlob = new Blob([dataStr], { type: "application/json" });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "devcloud-settings.json";
    link.click();
    URL.revokeObjectURL(url);
  };

  // Import settings from JSON
  const importSettings = (file) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const imported = JSON.parse(e.target.result || "{}");
          setSettings(normalizeSettingsShape(imported));
          setUnsavedChanges(true);
          resolve(true);
        } catch (error) {
          reject(error);
        }
      };
      reader.onerror = reject;
      reader.readAsText(file);
    });
  };

  // Create backup snapshot
  const createBackup = () => {
    const backup = {
      timestamp: new Date().toISOString(),
      settings: settings,
    };
    const backups = JSON.parse(localStorage.getItem("devcloud_backups") || "[]");
    backups.push(backup);
    // Keep only last 10 backups
    if (backups.length > 10) {
      backups.shift();
    }
    localStorage.setItem("devcloud_backups", JSON.stringify(backups));
    setSettings((prev) => ({ ...prev, lastBackup: backup.timestamp }));
  };

  // Restore from backup
  const restoreBackup = (timestamp) => {
    const backups = JSON.parse(localStorage.getItem("devcloud_backups") || "[]");
    const backup = backups.find((b) => b.timestamp === timestamp);
    if (backup) {
      setSettings(normalizeSettingsShape(backup.settings));
      setUnsavedChanges(true);
      return true;
    }
    return false;
  };

  // Get all backups
  const getBackups = () => {
    return JSON.parse(localStorage.getItem("devcloud_backups") || "[]");
  };

  const value = {
    settings,
    isLoaded,
    unsavedChanges,
    updateSetting,
    updateNestedSetting,
    updateSettings,
    saveSettings,
    cancelChanges,
    resetToDefaults,
    resetAllSettings,
    exportSettings,
    importSettings,
    createBackup,
    restoreBackup,
    getBackups,
  };

  return (
    <SettingsContext.Provider value={value}>
      {children}
    </SettingsContext.Provider>
  );
}

// Custom hook to use settings
export function useSettings() {
  const context = useContext(SettingsContext);
  if (!context) {
    throw new Error("useSettings must be used within SettingsProvider");
  }
  return context;
}
