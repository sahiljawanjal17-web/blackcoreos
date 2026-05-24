import { createContext, useContext, useEffect, useState } from "react";
import { useSettings } from "./SettingsContext";

// Language translations
const translations = {
  en: {
    // Navigation
    programming: "Programming",
    databases: "Databases",
    storage: "Storage",
    workspace: "Workspace",
    settings: "Settings",
    "editing-studio": "Editing Studio",
    security: "Security Center",
    account: "My Account",

    // Common
    save: "Save",
    cancel: "Cancel",
    reset: "Reset",
    delete: "Delete",
    edit: "Edit",
    back: "Back",
    search: "Search",
    loading: "Loading...",
    error: "Error",
    success: "Success",

    // Settings sections
    general: "General",
    appearance: "Appearance",
    language: "Language",
    timezone: "Time Zone",
    dateFormat: "Date Format",
    animations: "Animations",
    uiDensity: "UI Density",
    workspace: "Workspace",
    storage: "Storage & Data",
    backup: "Backup & Recovery",
    importExport: "Import / Export",
    security: "Security",
    privacy: "Privacy",
    notifications: "Notifications",
    account: "Account",
    system: "System Information",

    // Language options
    english: "English",
    hindi: "Hindi",
    spanish: "Spanish",
    french: "French",

    // Date formats
    "MM/DD/YYYY": "MM/DD/YYYY",
    "DD/MM/YYYY": "DD/MM/YYYY",
    "YYYY/MM/DD": "YYYY/MM/DD",

    // UI density
    compact: "Compact",
    comfortable: "Comfortable",

    // Backup frequency
    daily: "Daily",
    weekly: "Weekly",
    monthly: "Monthly",

    // Messages
    settingsSaved: "Settings saved successfully",
    settingsRestored: "Settings restored successfully",
    backupCreated: "Backup created successfully",
    settingsExported: "Settings exported successfully",
    settingsImported: "Settings imported successfully",
    confirmReset: "Are you sure you want to reset to defaults?",
    confirmDelete: "Are you sure you want to delete?",
  },
  hi: {
    // Navigation
    programming: "प्रोग्रामिंग",
    databases: "डेटाबेस",
    storage: "स्टोरेज",
    workspace: "वर्कस्पेस",
    settings: "सेटिंग्स",
    "editing-studio": "एडिटिंग स्टूडियो",
    security: "सुरक्षा केंद्र",
    account: "मेरा खाता",

    // Common
    save: "सहेजें",
    cancel: "रद्द करें",
    reset: "रीसेट",
    delete: "हटाएं",
    edit: "संपादित करें",
    back: "वापस",
    search: "खोजें",
    loading: "लोड हो रहा है...",
    error: "त्रुटि",
    success: "सफलता",

    // Settings sections
    general: "सामान्य",
    appearance: "दिखावट",
    language: "भाषा",
    timezone: "समय क्षेत्र",
    dateFormat: "दिनांक प्रारूप",
    animations: "एनिमेशन",
    uiDensity: "यूआई घनत्व",
    workspace: "वर्कस्पेस",
    storage: "स्टोरेज और डेटा",
    backup: "बैकअप और पुनर्प्राप्ति",
    importExport: "आयात / निर्यात",
    security: "सुरक्षा",
    privacy: "गोपनीयता",
    notifications: "सूचनाएं",
    account: "खाता",
    system: "सिस्टम जानकारी",

    // Language options
    english: "अंग्रेज़ी",
    hindi: "हिंदी",
    spanish: "स्पैनिश",
    french: "फ्रेंच",

    // Date formats
    "MM/DD/YYYY": "MM/DD/YYYY",
    "DD/MM/YYYY": "DD/MM/YYYY",
    "YYYY/MM/DD": "YYYY/MM/DD",

    // UI density
    compact: "कॉम्पैक्ट",
    comfortable: "आरामदायक",

    // Backup frequency
    daily: "दैनिक",
    weekly: "साप्ताहिक",
    monthly: "मासिक",

    // Messages
    settingsSaved: "सेटिंग्स सफलतापूर्वक सहेजी गईं",
    settingsRestored: "सेटिंग्स सफलतापूर्वक पुनर्स्थापित",
    backupCreated: "बैकअप सफलतापूर्वक बनाया गया",
    settingsExported: "सेटिंग्स सफलतापूर्वक निर्यात की गईं",
    settingsImported: "सेटिंग्स सफलतापूर्वक आयात की गईं",
    confirmReset: "क्या आप वाकई डिफ़ॉल्ट पर रीसेट करना चाहते हैं?",
    confirmDelete: "क्या आप वाकई हटाना चाहते हैं?",
  },
  es: {
    // Navigation
    programming: "Programación",
    databases: "Bases de datos",
    storage: "Almacenamiento",
    workspace: "Espacio de trabajo",
    settings: "Configuración",
    "editing-studio": "Estudio de edición",
    security: "Centro de seguridad",
    account: "Mi cuenta",

    // Common
    save: "Guardar",
    cancel: "Cancelar",
    reset: "Restablecer",
    delete: "Eliminar",
    edit: "Editar",
    back: "Atrás",
    search: "Buscar",
    loading: "Cargando...",
    error: "Error",
    success: "Éxito",

    // Settings sections
    general: "General",
    appearance: "Apariencia",
    language: "Idioma",
    timezone: "Zona horaria",
    dateFormat: "Formato de fecha",
    animations: "Animaciones",
    uiDensity: "Densidad de interfaz",
    workspace: "Espacio de trabajo",
    storage: "Almacenamiento y datos",
    backup: "Copia de seguridad y recuperación",
    importExport: "Importar / Exportar",
    security: "Seguridad",
    privacy: "Privacidad",
    notifications: "Notificaciones",
    account: "Cuenta",
    system: "Información del sistema",

    // Language options
    english: "Inglés",
    hindi: "Hindi",
    spanish: "Español",
    french: "Francés",

    // Date formats
    "MM/DD/YYYY": "MM/DD/YYYY",
    "DD/MM/YYYY": "DD/MM/YYYY",
    "YYYY/MM/DD": "YYYY/MM/DD",

    // UI density
    compact: "Compacto",
    comfortable: "Cómodo",

    // Backup frequency
    daily: "Diario",
    weekly: "Semanal",
    monthly: "Mensual",

    // Messages
    settingsSaved: "Configuración guardada exitosamente",
    settingsRestored: "Configuración restaurada exitosamente",
    backupCreated: "Copia de seguridad creada exitosamente",
    settingsExported: "Configuración exportada exitosamente",
    settingsImported: "Configuración importada exitosamente",
    confirmReset: "¿Estás seguro de que quieres restablecer a los valores predeterminados?",
    confirmDelete: "¿Estás seguro de que quieres eliminar?",
  },
  fr: {
    // Navigation
    programming: "Programmation",
    databases: "Bases de données",
    storage: "Stockage",
    workspace: "Espace de travail",
    settings: "Paramètres",
    "editing-studio": "Studio d'édition",
    security: "Centre de sécurité",
    account: "Mon compte",

    // Common
    save: "Enregistrer",
    cancel: "Annuler",
    reset: "Réinitialiser",
    delete: "Supprimer",
    edit: "Modifier",
    back: "Retour",
    search: "Rechercher",
    loading: "Chargement...",
    error: "Erreur",
    success: "Succès",

    // Settings sections
    general: "Général",
    appearance: "Apparence",
    language: "Langue",
    timezone: "Fuseau horaire",
    dateFormat: "Format de date",
    animations: "Animations",
    uiDensity: "Densité de l'interface",
    workspace: "Espace de travail",
    storage: "Stockage et données",
    backup: "Sauvegarde et récupération",
    importExport: "Importer / Exporter",
    security: "Sécurité",
    privacy: "Confidentialité",
    notifications: "Notifications",
    account: "Compte",
    system: "Informations système",

    // Language options
    english: "Anglais",
    hindi: "Hindi",
    spanish: "Espagnol",
    french: "Français",

    // Date formats
    "MM/DD/YYYY": "MM/DD/YYYY",
    "DD/MM/YYYY": "DD/MM/YYYY",
    "YYYY/MM/DD": "YYYY/MM/DD",

    // UI density
    compact: "Compact",
    comfortable: "Confortable",

    // Backup frequency
    daily: "Quotidien",
    weekly: "Hebdomadaire",
    monthly: "Mensuel",

    // Messages
    settingsSaved: "Paramètres enregistrés avec succès",
    settingsRestored: "Paramètres restaurés avec succès",
    backupCreated: "Sauvegarde créée avec succès",
    settingsExported: "Paramètres exportés avec succès",
    settingsImported: "Paramètres importés avec succès",
    confirmReset: "Êtes-vous sûr de vouloir réinitialiser aux valeurs par défaut?",
    confirmDelete: "Êtes-vous sûr de vouloir supprimer?",
  },
};

// Create context
const LanguageContext = createContext(null);

// Provider component
const defaultLanguageFallback = "en";

export function LanguageProvider({ children }) {
  const { settings } = useSettings();

  const safeLanguage = settings?.general?.language ?? defaultLanguageFallback;

  const [currentLanguage, setCurrentLanguage] = useState(safeLanguage);

  // Update language when settings change
  useEffect(() => {
    setCurrentLanguage(safeLanguage);
  }, [safeLanguage]);

  // Translation function
  const t = (key) => {
    const langCode = currentLanguage === "English" ? "en" : 
                     currentLanguage === "Hindi" ? "hi" :
                     currentLanguage === "Spanish" ? "es" :
                     currentLanguage === "French" ? "fr" : "en";
    return translations[langCode]?.[key] || translations.en[key] || key;
  };

  // Change language
  const changeLanguage = (lang) => {
    setCurrentLanguage(lang);
  };

  // Get available languages
  const getAvailableLanguages = () => {
    return Object.keys(translations);
  };

  const value = {
    currentLanguage,
    t,
    changeLanguage,
    getAvailableLanguages,
    translations,
  };

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
}

// Custom hook to use language
export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error("useLanguage must be used within LanguageProvider");
  }
  return context;
}
