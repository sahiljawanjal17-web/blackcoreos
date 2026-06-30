// DevCloudFoundation.jsx
// STAGE 1: Refined Foundation System for DevCloud Accounts OS
// Quality pass: Optimized performance, consistent interaction, professional polish

import React from 'react';

const foundationStyles = `
  /* ---------- COLOR SYSTEM (unchanged, already solid) ---------- */
  :root {
    --dc-bg-deep: #030712;
    --dc-bg-surface: rgba(10, 15, 25, 0.6);
    --dc-bg-glass: rgba(15, 20, 30, 0.55);
    --dc-bg-elevated: rgba(20, 28, 40, 0.75);
    --dc-bg-card: rgba(12, 18, 28, 0.7);

    --dc-accent: #00f0ff;
    --dc-accent-soft: rgba(0, 240, 255, 0.12);
    --dc-accent-glow: rgba(0, 240, 255, 0.4);
    --dc-accent-secondary: #8b5cf6;
    --dc-accent-secondary-glow: rgba(139, 92, 246, 0.35);

    --dc-success: #10b981;
    --dc-success-glow: rgba(16, 185, 129, 0.45);
    --dc-warning: #f59e0b;
    --dc-warning-glow: rgba(245, 158, 11, 0.45);
    --dc-error: #ef4444;
    --dc-error-glow: rgba(239, 68, 68, 0.5);

    --dc-text-primary: #e2e8f0;
    --dc-text-secondary: #94a3b8;
    --dc-text-disabled: #64748b;
    --dc-text-accent: #00f0ff;

    --dc-border-default: rgba(255, 255, 255, 0.06);
    --dc-border-hover: rgba(0, 240, 255, 0.3);
    --dc-border-active: rgba(0, 240, 255, 0.45);
    --dc-border-danger: rgba(239, 68, 68, 0.3);
  }

  /* ---------- TYPOGRAPHY SYSTEM ---------- */
  :root {
    --dc-font-family: 'Inter', 'SF Pro Display', -apple-system, sans-serif;
    --dc-font-mono: 'JetBrains Mono', 'Fira Code', monospace;

    --dc-text-hero: 2rem;       /* 32px */
    --dc-text-heading: 1.5rem;  /* 24px */
    --dc-text-section: 1.125rem;/* 18px */
    --dc-text-card-title: 0.9375rem; /* 15px */
    --dc-text-body: 0.8125rem;  /* 13px */
    --dc-text-label: 0.6875rem; /* 11px */
    --dc-text-caption: 0.625rem;/* 10px */

    --dc-weight-regular: 400;
    --dc-weight-medium: 500;
    --dc-weight-semibold: 600;
    --dc-weight-bold: 700;

    --dc-line-height-tight: 1.2;
    --dc-line-height-normal: 1.5;
    --dc-line-height-relaxed: 1.6;
    --dc-letter-spacing-wide: 0.04em;
  }

  /* ---------- SPACING SYSTEM ---------- */
  :root {
    --dc-space-1: 4px;
    --dc-space-2: 8px;
    --dc-space-3: 12px;
    --dc-space-4: 16px;
    --dc-space-5: 24px;
    --dc-space-6: 32px;
    --dc-space-7: 48px;
    --dc-space-8: 64px;

    --dc-sidebar-width: 260px;
    --dc-content-padding: var(--dc-space-5);
    --dc-section-gap: var(--dc-space-5);
    --dc-card-padding: var(--dc-space-5);
  }

  /* ---------- MOTION SYSTEM ---------- */
  :root {
    --dc-transition-fast: 150ms;
    --dc-transition-normal: 250ms;
    --dc-transition-slow: 400ms;
    --dc-transition-cinematic: 600ms;

    --dc-ease-out: cubic-bezier(0.16, 1, 0.3, 1);
    --dc-ease-in-out: cubic-bezier(0.42, 0, 0.58, 1);
    --dc-ease-spring: cubic-bezier(0.34, 1.56, 0.64, 1);
    --dc-ease-smooth: cubic-bezier(0.25, 0.46, 0.45, 0.94);
  }

  /* ---------- GLOBAL ATMOSPHERE (refined) ---------- */
  .devcloud-foundation-active {
    background: var(--dc-bg-deep);
    color: var(--dc-text-primary);
    font-family: var(--dc-font-family);
    -webkit-font-smoothing: antialiased;
    -moz-osx-font-smoothing: grayscale;

    background-image:
      linear-gradient(rgba(0, 240, 255, 0.025) 1px, transparent 1px),
      linear-gradient(90deg, rgba(0, 240, 255, 0.025) 1px, transparent 1px);
    background-size: 60px 60px;
    animation: gridMove 25s linear infinite;
    position: fixed;
    inset: 0;
    overflow: hidden;
  }

  @keyframes gridMove {
    0% { background-position: 0 0, 0 0; }
    100% { background-position: 60px 60px, -60px 60px; }
  }

  .devcloud-foundation-active::before {
    content: '';
    position: absolute;
    width: 800px; height: 800px;
    background: radial-gradient(circle, rgba(0,240,255,0.04) 0%, transparent 70%);
    top: -300px; right: -200px;
    pointer-events: none;
    animation: orbFloat 12s ease-in-out infinite;
  }

  @keyframes orbFloat {
    0%, 100% { transform: translate(0, 0); }
    50% { transform: translate(-40px, 25px); }
  }

  /* ====== COMPONENT RULES (refined) ====== */

  /* Glass card */
  .dc-glass-card {
    background: var(--dc-bg-glass);
    backdrop-filter: blur(var(--dc-glass-blur-md)) saturate(var(--dc-glass-saturation));
    -webkit-backdrop-filter: blur(var(--dc-glass-blur-md)) saturate(var(--dc-glass-saturation));
    border: 1px solid var(--dc-border-default);
    border-radius: 18px;
    box-shadow: 0 4px 20px rgba(0,0,0,0.5), 0 2px 8px rgba(0,0,0,0.4);
    transition: transform 0.25s cubic-bezier(0.25, 0.46, 0.45, 0.94),
                box-shadow 0.25s cubic-bezier(0.25, 0.46, 0.45, 0.94),
                border-color 0.25s;
    will-change: transform, box-shadow;
    transform: translateZ(0); /* promote layer */
  }

  .dc-glass-card:hover {
    transform: translateY(-3px) scale(1.01);
    border-color: var(--dc-border-hover);
    box-shadow: 0 8px 30px rgba(0,0,0,0.6), 0 0 20px var(--dc-accent-glow);
  }

  .dc-glass-card:active {
    transform: scale(0.99);
    transition: transform 0.1s;
  }

  /* Button (refined) */
  .dc-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: var(--dc-space-2);
    padding: var(--dc-space-3) var(--dc-space-4);
    border-radius: 10px;
    font-weight: var(--dc-weight-semibold);
    font-size: var(--dc-text-body);
    letter-spacing: 0.3px;
    border: 1px solid var(--dc-border-default);
    background: var(--dc-bg-glass);
    backdrop-filter: blur(6px);
    color: var(--dc-text-primary);
    cursor: pointer;
    transition: transform 0.15s cubic-bezier(0.34, 1.56, 0.64, 1),
                box-shadow 0.15s cubic-bezier(0.25, 0.46, 0.45, 0.94),
                background 0.15s,
                border-color 0.15s;
    will-change: transform;
  }

  .dc-btn:hover {
    background: rgba(0, 240, 255, 0.1);
    border-color: var(--dc-border-hover);
    box-shadow: 0 0 14px var(--dc-accent-glow);
    transform: translateY(-1px);
  }

  .dc-btn:active {
    transform: scale(0.96);
    box-shadow: none;
    transition: transform 0.08s;
  }

  .dc-btn.primary {
    background: var(--dc-accent);
    color: #030712;
    border-color: var(--dc-accent);
    font-weight: var(--dc-weight-bold);
  }

  .dc-btn.primary:hover {
    background: #33f5ff;
    box-shadow: 0 0 22px var(--dc-accent-glow);
  }

  .dc-btn:disabled,
  .dc-btn.disabled {
    opacity: 0.45;
    pointer-events: none;
    filter: grayscale(20%);
  }

  /* Input (refined) */
  .dc-input {
    background: rgba(0, 0, 0, 0.35);
    border: 1px solid var(--dc-border-default);
    border-radius: 10px;
    padding: var(--dc-space-3) var(--dc-space-4);
    color: var(--dc-text-primary);
    font-size: var(--dc-text-body);
    font-family: inherit;
    outline: none;
    transition: border-color 0.2s, box-shadow 0.2s;
  }

  .dc-input:focus {
    border-color: var(--dc-accent);
    box-shadow: 0 0 10px var(--dc-accent-glow);
  }

  .dc-input.error {
    border-color: var(--dc-error);
    box-shadow: 0 0 10px var(--dc-error-glow);
    animation: shake 0.4s ease-in-out;
  }

  @keyframes shake {
    0%, 100% { transform: translateX(0); }
    20%, 60% { transform: translateX(-4px); }
    40%, 80% { transform: translateX(4px); }
  }

  /* Toggle (refined) */
  .dc-toggle {
    width: 48px;
    height: 26px;
    border-radius: 13px;
    background: rgba(255,255,255,0.08);
    cursor: pointer;
    position: relative;
    transition: background 0.25s;
  }
  .dc-toggle.on { background: var(--dc-accent); }
  .dc-toggle-knob {
    width: 22px;
    height: 22px;
    border-radius: 50%;
    background: radial-gradient(circle at 30% 30%, #fff, #bbb);
    box-shadow: 0 2px 5px rgba(0,0,0,0.3);
    position: absolute;
    top: 2px; left: 2px;
    transition: transform 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
  }
  .dc-toggle.on .dc-toggle-knob { transform: translateX(22px); }

  /* Icon container */
  .dc-icon-box {
    width: 36px;
    height: 36px;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 10px;
    background: rgba(255,255,255,0.04);
    border: 1px solid var(--dc-border-default);
    transition: all 0.2s var(--dc-ease-smooth);
  }
  .dc-icon-box.active {
    background: var(--dc-accent-soft);
    border-color: var(--dc-accent);
    box-shadow: 0 0 12px var(--dc-accent-glow);
  }

  /* Scrollbar */
  ::-webkit-scrollbar { width: 6px; }
  ::-webkit-scrollbar-track { background: transparent; }
  ::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.1); border-radius: 3px; }
  ::-webkit-scrollbar-thumb:hover { background: rgba(255,255,255,0.2); }

  /* Reduced motion / accessibility */
  @media (prefers-reduced-motion: reduce) {
    .devcloud-foundation-active,
    .devcloud-foundation-active::before,
    .dc-glass-card,
    .dc-btn,
    .dc-toggle,
    .dc-toggle-knob {
      animation: none !important;
      transition: none !important;
    }
    .dc-glass-card:hover { transform: none; }
    .dc-btn:hover { transform: none; }
  }

  /* Low-end device performance class */
  .dc-reduced-blur .dc-glass-card {
    backdrop-filter: none;
    -webkit-backdrop-filter: none;
    background: rgba(20, 28, 40, 0.85);
  }
  .dc-reduced-blur .devcloud-foundation-active::before,
  .dc-reduced-blur .devcloud-foundation-active::after {
    display: none;
  }

  /* Utility classes */
  .dc-text-hero { font-size: var(--dc-text-hero); font-weight: var(--dc-weight-bold); letter-spacing: -0.02em; }
  .dc-text-heading { font-size: var(--dc-text-heading); font-weight: var(--dc-weight-semibold); }
  .dc-text-section { font-size: var(--dc-text-section); font-weight: var(--dc-weight-medium); }
  .dc-text-card-title { font-size: var(--dc-text-card-title); font-weight: var(--dc-weight-semibold); }
  .dc-text-muted { color: var(--dc-text-secondary); }
  .dc-text-accent { color: var(--dc-text-accent); }

  /* Responsive */
  @media (max-width: 768px) {
    :root {
      --dc-sidebar-width: 0px;
      --dc-content-padding: var(--dc-space-3);
      --dc-card-padding: var(--dc-space-4);
    }
  }
`;

export default function DevCloudFoundation({ children }) {
  return (
    <>
      <style>{foundationStyles}</style>
      <div className="devcloud-foundation-active">
        {children}
      </div>
    </>
  );
}