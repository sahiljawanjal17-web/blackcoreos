import { createContext, useContext, useEffect } from "react";
import { useSettings } from "./SettingsContext";

// Create context
const ThemeContext = createContext(null);

// Provider component
export function ThemeProvider({ children }) {
  const { settings } = useSettings();

  // Apply CSS variables based on settings
  useEffect(() => {
    const root = document.documentElement;

    // Apply appearance settings as CSS variables
    root.style.setProperty("--primary-neon", settings.primaryNeonColor);
    root.style.setProperty("--secondary-neon", settings.secondaryNeonColor);
    root.style.setProperty("--accent-glow", settings.accentGlow);
    root.style.setProperty("--card-bg", settings.cardBackground);
    root.style.setProperty("--sidebar-bg", settings.sidebarColor);
    root.style.setProperty("--workspace-bg", settings.workspaceBackground);
    root.style.setProperty("--blur-intensity", `${settings.blurIntensity}px`);
    root.style.setProperty("--glass-transparency", settings.glassTransparency);
    root.style.setProperty("--border-glow", settings.borderGlow);
    root.style.setProperty("--shadow-intensity", settings.shadowIntensity);
    root.style.setProperty("--rounded-corners", settings.roundedCorners);
    root.style.setProperty("--font-family", settings.fontFamily);
    root.style.setProperty("--font-size", `${settings.fontSize}px`);

    // Apply UI density
    if (settings.uiDensity === "compact") {
      root.style.setProperty("--spacing-scale", "0.75");
      root.style.setProperty("--padding-scale", "0.8");
    } else {
      root.style.setProperty("--spacing-scale", "1");
      root.style.setProperty("--padding-scale", "1");
    }

    // Apply animation settings
    root.style.setProperty("--transition-speed", `${settings.transitionSpeed}s`);
    root.style.setProperty("--animation-speed", settings.animationSpeed);

    // Apply reduce motion
    if (settings.reduceMotion) {
      root.style.setProperty("--reduce-motion", "reduce");
    } else {
      root.style.setProperty("--reduce-motion", "no-preference");
    }

    // Apply hover intensity
    root.style.setProperty("--hover-intensity", settings.hoverIntensity);
  }, [settings]);

  const value = {
    settings,
  };

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
}

// Custom hook to use theme
/* eslint-disable react-refresh/only-export-components */
export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error("useTheme must be used within ThemeProvider");
  }
  return context;
}
