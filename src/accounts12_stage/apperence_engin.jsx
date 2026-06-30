// DevCloudAppearanceEngine.jsx
// STAGE 10 REFINED: Ultra‑Polished World‑Class Real‑Time Design System

import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react';

const defaultSettings = {
  themeMode: 'cyber',
  accentColor: '#00f0ff',
  blurIntensity: 12,
  animationSpeed: 'normal',
  density: 'balanced',
  performanceMode: false,
};

const presets = {
  cyber: { themeMode: 'cyber', accentColor: '#00f0ff', blurIntensity: 14, animationSpeed: 'normal', density: 'balanced', performanceMode: false },
  corporate: { themeMode: 'corporate', accentColor: '#3b82f6', blurIntensity: 8, animationSpeed: 'slow', density: 'balanced', performanceMode: false },
  minimal: { themeMode: 'minimal', accentColor: '#6366f1', blurIntensity: 4, animationSpeed: 'fast', density: 'compact', performanceMode: false },
  glass: { themeMode: 'glass', accentColor: '#a78bfa', blurIntensity: 20, animationSpeed: 'slow', density: 'spacious', performanceMode: false },
  ultra: { themeMode: 'ultra', accentColor: '#f0f0f0', blurIntensity: 6, animationSpeed: 'normal', density: 'balanced', performanceMode: true },
};

export default function DevCloudAppearanceEngine({ onSettingsChange }) {
  const [settings, setSettings] = useState(() => {
    try {
      const saved = localStorage.getItem('devcloud_appearance');
      return saved ? { ...defaultSettings, ...JSON.parse(saved) } : defaultSettings;
    } catch { return defaultSettings; }
  });

  const [isTransitioning, setIsTransitioning] = useState(false);
  const transitionTimeoutRef = useRef(null);

  // Persist
  useEffect(() => {
    localStorage.setItem('devcloud_appearance', JSON.stringify(settings));
    onSettingsChange?.(settings);
  }, [settings, onSettingsChange]);

  // Apply theme variables to :root with smooth transition overlay
  useEffect(() => {
    const root = document.documentElement;
    const themeColors = {
      cyber: {
        '--dc-bg-deep': '#030712', '--dc-bg-surface': 'rgba(10,15,25,0.6)', '--dc-bg-glass': 'rgba(15,20,30,0.55)',
        '--dc-border-default': 'rgba(0,240,255,0.15)', '--dc-text-primary': '#e2e8f0', '--dc-text-secondary': '#94a3b8',
        '--dc-accent': settings.accentColor, '--dc-accent-soft': `${settings.accentColor}20`, '--dc-accent-glow': `${settings.accentColor}60`,
      },
      corporate: {
        '--dc-bg-deep': '#0f172a', '--dc-bg-surface': 'rgba(30,41,59,0.7)', '--dc-bg-glass': 'rgba(30,41,59,0.5)',
        '--dc-border-default': 'rgba(255,255,255,0.08)', '--dc-text-primary': '#f8fafc', '--dc-text-secondary': '#94a3b8',
        '--dc-accent': settings.accentColor, '--dc-accent-soft': `${settings.accentColor}15`, '--dc-accent-glow': `${settings.accentColor}40`,
      },
      minimal: {
        '--dc-bg-deep': '#ffffff', '--dc-bg-surface': 'rgba(255,255,255,0.8)', '--dc-bg-glass': 'rgba(255,255,255,0.7)',
        '--dc-border-default': 'rgba(0,0,0,0.08)', '--dc-text-primary': '#1e293b', '--dc-text-secondary': '#64748b',
        '--dc-accent': settings.accentColor, '--dc-accent-soft': `${settings.accentColor}10`, '--dc-accent-glow': `${settings.accentColor}30`,
      },
      glass: {
        '--dc-bg-deep': '#0a0a0a', '--dc-bg-surface': 'rgba(20,20,20,0.5)', '--dc-bg-glass': 'rgba(30,30,30,0.3)',
        '--dc-border-default': 'rgba(255,255,255,0.15)', '--dc-text-primary': '#ffffff', '--dc-text-secondary': '#aaaaaa',
        '--dc-accent': settings.accentColor, '--dc-accent-soft': `${settings.accentColor}25`, '--dc-accent-glow': `${settings.accentColor}70`,
      },
      ultra: {
        '--dc-bg-deep': '#000000', '--dc-bg-surface': 'rgba(20,20,20,0.9)', '--dc-bg-glass': 'rgba(30,30,30,0.8)',
        '--dc-border-default': 'rgba(255,255,255,0.1)', '--dc-text-primary': '#f5f5f5', '--dc-text-secondary': '#a3a3a3',
        '--dc-accent': settings.accentColor, '--dc-accent-soft': `${settings.accentColor}18`, '--dc-accent-glow': `${settings.accentColor}55`,
      },
    };

    const colors = themeColors[settings.themeMode] || themeColors.cyber;
    Object.entries(colors).forEach(([key, value]) => root.style.setProperty(key, value));

    root.style.setProperty('--dc-blur', settings.performanceMode ? '0px' : `${settings.blurIntensity}px`);

    const densityMap = {
      compact: { '--dc-space-factor': '0.75', '--dc-card-padding': '12px' },
      balanced: { '--dc-space-factor': '1', '--dc-card-padding': '16px' },
      spacious: { '--dc-space-factor': '1.3', '--dc-card-padding': '24px' },
    };
    const space = densityMap[settings.density] || densityMap.balanced;
    root.style.setProperty('--dc-space-factor', space['--dc-space-factor']);
    root.style.setProperty('--dc-card-padding', space['--dc-card-padding']);

    const speedMap = { slow: '1.5', normal: '1', fast: '0.7' };
    root.style.setProperty('--dc-transition-factor', speedMap[settings.animationSpeed]);

    if (settings.performanceMode) {
      root.classList.add('performance-mode');
    } else {
      root.classList.remove('performance-mode');
    }
  }, [settings]);

  // Cinematic theme switching
  const transitionToTheme = useCallback((newSettings) => {
    setIsTransitioning(true);
    if (transitionTimeoutRef.current) clearTimeout(transitionTimeoutRef.current);
    transitionTimeoutRef.current = setTimeout(() => {
      setSettings(prev => ({ ...prev, ...newSettings }));
      setIsTransitioning(false);
    }, 80);
  }, []);

  const updateSetting = useCallback((key, value) => {
    if (key === 'themeMode' || key === 'accentColor') {
      transitionToTheme({ [key]: value });
    } else {
      setSettings(prev => ({ ...prev, [key]: value }));
    }
  }, [transitionToTheme]);

  const applyPreset = useCallback((presetName) => {
    const preset = presets[presetName];
    if (preset) transitionToTheme(preset);
  }, [transitionToTheme]);

  const themeOptions = [
    { value: 'cyber', label: 'Cyber Neon' },
    { value: 'corporate', label: 'Corporate Dark' },
    { value: 'minimal', label: 'Minimal Clean' },
    { value: 'glass', label: 'Futuristic Glass' },
    { value: 'ultra', label: 'Ultra Dark' },
  ];

  const accentColors = ['#00f0ff', '#8b5cf6', '#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#f0f0f0'];
  const densityOptions = ['compact', 'balanced', 'spacious'];
  const speedOptions = ['slow', 'normal', 'fast'];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--dc-section-gap)', position: 'relative' }}>
      {/* Transition overlay */}
      {isTransitioning && (
        <div style={{
          position: 'fixed', inset: 0, zIndex: 10000,
          background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(4px)',
          opacity: 1, transition: 'opacity 0.25s ease',
          pointerEvents: 'none',
        }} />
      )}

      <h2 style={{ fontSize: 'var(--dc-text-section)', fontWeight: 'var(--dc-weight-semibold)', margin: 0 }}>
        🎨 Appearance Engine
      </h2>

      {/* Presets */}
      <div className="dc-glass-card" style={{ padding: 'var(--dc-space-4)' }}>
        <div style={{ fontSize: 'var(--dc-text-card-title)', fontWeight: 'var(--dc-weight-semibold)', marginBottom: 12 }}>
          Presets
        </div>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          {Object.keys(presets).map(name => (
            <button
              key={name}
              className={`dc-btn ${settings.themeMode === name ? 'primary' : ''}`}
              style={{ textTransform: 'capitalize' }}
              onClick={() => applyPreset(name)}
            >
              {name}
            </button>
          ))}
        </div>
      </div>

      {/* Theme Mode */}
      <div className="dc-glass-card" style={{ padding: 'var(--dc-space-4)' }}>
        <div style={{ fontSize: 'var(--dc-text-card-title)', fontWeight: 'var(--dc-weight-semibold)', marginBottom: 12 }}>
          Theme Mode
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {themeOptions.map(opt => (
            <button
              key={opt.value}
              className={`dc-btn ${settings.themeMode === opt.value ? 'primary' : ''}`}
              onClick={() => updateSetting('themeMode', opt.value)}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Accent Color */}
      <div className="dc-glass-card" style={{ padding: 'var(--dc-space-4)' }}>
        <div style={{ fontSize: 'var(--dc-text-card-title)', fontWeight: 'var(--dc-weight-semibold)', marginBottom: 12 }}>
          Accent Color
        </div>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          {accentColors.map(color => (
            <div
              key={color}
              onClick={() => updateSetting('accentColor', color)}
              style={{
                width: 36, height: 36, borderRadius: 12,
                background: color,
                cursor: 'pointer',
                border: settings.accentColor === color ? '3px solid #fff' : '3px solid transparent',
                transition: 'transform 0.2s, border 0.2s, box-shadow 0.2s',
                boxShadow: settings.accentColor === color ? `0 0 14px ${color}` : 'none',
              }}
              onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.15)'}
              onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}
            />
          ))}
        </div>
      </div>

      {/* Blur Intensity */}
      <div className="dc-glass-card" style={{ padding: 'var(--dc-space-4)' }}>
        <div style={{ fontSize: 'var(--dc-text-card-title)', fontWeight: 'var(--dc-weight-semibold)', marginBottom: 12 }}>
          Blur Intensity ({settings.blurIntensity}px)
        </div>
        <input
          type="range"
          min={0}
          max={20}
          value={settings.blurIntensity}
          onChange={e => updateSetting('blurIntensity', Number(e.target.value))}
          style={{ width: '100%', accentColor: 'var(--dc-accent)' }}
        />
      </div>

      {/* Animation Speed */}
      <div className="dc-glass-card" style={{ padding: 'var(--dc-space-4)' }}>
        <div style={{ fontSize: 'var(--dc-text-card-title)', fontWeight: 'var(--dc-weight-semibold)', marginBottom: 12 }}>
          Animation Speed
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          {speedOptions.map(speed => (
            <button
              key={speed}
              className={`dc-btn ${settings.animationSpeed === speed ? 'primary' : ''}`}
              onClick={() => updateSetting('animationSpeed', speed)}
            >
              {speed.charAt(0).toUpperCase() + speed.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* Layout Density */}
      <div className="dc-glass-card" style={{ padding: 'var(--dc-space-4)' }}>
        <div style={{ fontSize: 'var(--dc-text-card-title)', fontWeight: 'var(--dc-weight-semibold)', marginBottom: 12 }}>
          Layout Density
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          {densityOptions.map(density => (
            <button
              key={density}
              className={`dc-btn ${settings.density === density ? 'primary' : ''}`}
              onClick={() => updateSetting('density', density)}
            >
              {density.charAt(0).toUpperCase() + density.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* Performance Mode */}
      <div className="dc-glass-card" style={{ padding: 'var(--dc-space-4)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <div style={{ fontSize: 'var(--dc-text-card-title)', fontWeight: 'var(--dc-weight-semibold)' }}>Performance Mode</div>
          <div style={{ fontSize: 'var(--dc-text-caption)', color: 'var(--dc-text-secondary)' }}>Reduce effects for low‑end devices</div>
        </div>
        <div className={`dc-toggle ${settings.performanceMode ? 'on' : ''}`} onClick={() => updateSetting('performanceMode', !settings.performanceMode)}>
          <div className="dc-toggle-knob" />
        </div>
      </div>

      {/* Global performance CSS */}
      <style>{`
        .performance-mode * {
          text-shadow: none !important;
          box-shadow: none !important;
          backdrop-filter: none !important;
        }
        :root {
          --dc-transition-duration: calc(0.25s * var(--dc-transition-factor, 1));
          --dc-space-unit: calc(8px * var(--dc-space-factor, 1));
        }
      `}</style>
    </div>
  );
}