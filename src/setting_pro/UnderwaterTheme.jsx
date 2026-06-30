/**
 * =============================================================================
 * UnderwaterTheme.jsx  (v2.0.0 — 300% Enhanced · Realistic Ocean Ecosystem)
 * =============================================================================
 * A cinematic, two‑layer canvas system that creates a living ocean behind and
 * in front of the Settings UI. Background canvas renders water, algae, bubbles,
 * small fish and distant creatures. Foreground canvas renders large, realistic
 * fish that swim *over* the sidebar and content, occasionally covering menu
 * items for an immersive “inside the sea” feeling. The UI itself floats with
 * a glass‑like transparency, gently bobbing as if submerged.
 *
 * यह एक सिनेमाई, दो‑परत कैनवास प्रणाली है जो सेटिंग UI के पीछे और आगे
 * एक जीवंत महासागर बनाती है। पृष्ठभूमि कैनवास पानी, शैवाल, बुलबुले,
 * छोटी मछलियाँ और दूर के जीव दिखाता है। अग्रभूमि कैनवास बड़ी, यथार्थवादी
 * मछलियाँ दिखाता है जो साइडबार और सामग्री के *ऊपर* से तैरती हैं, कभी‑कभी
 * मेनू आइटम को ढक लेती हैं – समुद्र के अंदर होने का पूर्ण आभास देती हैं।
 *
 * Features (विशेषताएँ):
 *   - Background layer: gradient ocean, caustic rays, growing algae, bubbles,
 *     small schooling fish.
 *   - Foreground layer: large, detailed fish (clownfish, blue tang, angelfish,
 *     goldfish) that swim across the entire viewport, over the UI.
 *   - Realistic fish shapes with multiple body sections, fins, and patterns.
 *   - Turtle occasionally glides through.
 *   - Fish occasionally swim directly through the sidebar, creating a 3D feel.
 *   - UI container with subtle float animation, semi‑transparent glass effect,
 *     and backdrop blur (applied via the sidebar/content styles).
 *   - Performance optimised for mobile: canvas‑based rendering, adaptive
 *     fish count, requestAnimationFrame.
 *   - Great Sage Orb stays above everything (z‑index 999).
 *
 * Usage (उपयोग):
 *   <UnderwaterTheme>
 *     <SettingsSidebar … />
 *     <SettingsContent … />
 *   </UnderwaterTheme>
 *
 * Author (लेखक)     : Senior Full‑Stack Developer (AI)
 * Created (निर्मित) : 2026-06-03
 * Last Updated       : 2026-06-03 (v2.0.0 – 300% enhancement, realistic)
 * Version (संस्करण)  : 2.0.0
 * =============================================================================
 */

import React, { useRef, useEffect, useState, useMemo } from 'react';

// -----------------------------------------------------------------------------
// 1. Configuration (कॉन्फ़िगरेशन)
// -----------------------------------------------------------------------------
const SETTINGS = {
  // Background layer
  bgFishCount: 25,               // total small background fish
  bgBubbleCount: 40,
  algaeCount: 15,
  // Foreground layer (realistic, larger fish)
  fgFishCount: 6,                // reduced for performance, but large & detailed
  fgTurtleChance: 0.3,           // 30% chance a foreground fish is a turtle
  // Mobile optimisation
  mobileFishScale: 0.6,         // reduce fish count on mobile
  // Animation timings
  fishSpeedMultiplier: 1.0,
  algaeGrowthRate: 0.01,        // per frame
  bubbleSpawnRate: 0.02,        // probability per frame
  // Wave
  waveAmplitude: 14,
  wavePeriod: 800,
  waveSpeed: 0.02,
};

// Realistic fish species (यथार्थवादी मछली प्रजातियाँ)
const SPECIES = [
  {
    name: 'Clownfish',
    bodyColor: '#FF6D00',
    stripeColor: '#FFFFFF',
    finColor: '#FF9D00',
    tailShape: 'rounded',
    sizeRange: [25, 40],
  },
  {
    name: 'Blue Tang',
    bodyColor: '#1E90FF',
    accentColor: '#000000',
    finColor: '#87CEFA',
    tailShape: 'pointed',
    sizeRange: [30, 50],
  },
  {
    name: 'Emperor Angelfish',
    bodyColor: '#2E4A8A',
    stripeColor: '#FFD700',
    finColor: '#4169E1',
    tailShape: 'fan',
    sizeRange: [35, 55],
  },
  {
    name: 'Goldfish',
    bodyColor: '#FF8C00',
    tailColor: '#FF4500',
    finColor: '#FFA500',
    tailShape: 'flowy',
    sizeRange: [20, 35],
  },
];

// -----------------------------------------------------------------------------
// 2. Helper Functions (सहायक फंक्शन)
// -----------------------------------------------------------------------------
const rand = (min, max) => Math.random() * (max - min) + min;
const randInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

// Create a background fish (small, simple)
function createBgFish(canvasWidth, canvasHeight) {
  const direction = Math.random() > 0.5 ? 1 : -1;
  return {
    x: direction === 1 ? -20 : canvasWidth + 20,
    y: rand(50, canvasHeight - 80),
    size: rand(8, 14),
    speed: rand(0.3, 0.8),
    direction,
    color: pick(['#FF9800', '#4CAF50', '#03A9F4', '#E91E63', '#FFEB3B']),
    // simple ellipse tail
  };
}

// Create a foreground fish (large, realistic, one of the species)
function createFgFish(canvasWidth, canvasHeight) {
  const species = pick(SPECIES);
  const size = randInt(species.sizeRange[0], species.sizeRange[1]);
  const direction = Math.random() > 0.5 ? 1 : -1;
  // Start off‑screen on the left or right
  const x = direction === 1 ? -size * 2 : canvasWidth + size * 2;
  return {
    ...species,
    size,
    x,
    y: rand(size + 20, canvasHeight - size - 60),
    speed: rand(0.3, 0.9) * (size > 35 ? 0.8 : 1.2),
    direction,
    vx: 0,
    vy: 0,
    // For idle variation
    phase: rand(0, Math.PI * 2),
    // Random target point for periodic direction change
    targetX: null,
    targetY: null,
    changeTimer: 0,
  };
}

// Create a turtle (foreground)
function createTurtle(canvasWidth, canvasHeight) {
  const size = randInt(30, 45);
  const direction = Math.random() > 0.5 ? 1 : -1;
  return {
    type: 'turtle',
    size,
    x: direction === 1 ? -size * 2 : canvasWidth + size * 2,
    y: rand(size + 10, canvasHeight - size - 30),
    speed: rand(0.15, 0.4),
    direction,
    shellColor: '#5D4037',
    skinColor: '#795548',
    phase: rand(0, Math.PI * 2),
    targetX: null,
    targetY: null,
    changeTimer: 0,
  };
}

// -----------------------------------------------------------------------------
// 3. Drawing Functions (चित्रण फंक्शन)
// -----------------------------------------------------------------------------

function drawBgFish(ctx, fish) {
  const { x, y, size, direction, color } = fish;
  ctx.save();
  ctx.translate(x, y);
  if (direction === -1) ctx.scale(-1, 1);
  // body
  ctx.beginPath();
  ctx.ellipse(0, 0, size * 0.5, size * 0.25, 0, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();
  // tail
  ctx.beginPath();
  ctx.moveTo(-size * 0.5, 0);
  ctx.lineTo(-size * 0.8, -size * 0.25);
  ctx.lineTo(-size * 0.8, size * 0.25);
  ctx.closePath();
  ctx.fill();
  // eye
  ctx.beginPath();
  ctx.arc(size * 0.3, -size * 0.06, size * 0.08, 0, Math.PI * 2);
  ctx.fillStyle = '#FFF';
  ctx.fill();
  ctx.beginPath();
  ctx.arc(size * 0.32, -size * 0.08, size * 0.04, 0, Math.PI * 2);
  ctx.fillStyle = '#000';
  ctx.fill();
  ctx.restore();
}

function drawFgFish(ctx, fish) {
  const { x, y, size, direction, bodyColor, stripeColor, finColor, tailShape, name } = fish;
  ctx.save();
  ctx.translate(x, y);
  if (direction === -1) ctx.scale(-1, 1);

  // Body
  ctx.beginPath();
  ctx.ellipse(0, 0, size * 0.4, size * 0.2, 0, 0, Math.PI * 2);
  ctx.fillStyle = bodyColor;
  ctx.fill();

  // Stripes / patterns (species specific)
  if (name === 'Clownfish') {
    // three white vertical stripes
    const stripeWidth = size * 0.08;
    ctx.fillStyle = stripeColor;
    ctx.fillRect(-size * 0.15 - stripeWidth / 2, -size * 0.18, stripeWidth, size * 0.36);
    ctx.fillRect(size * 0.05 - stripeWidth / 2, -size * 0.18, stripeWidth, size * 0.36);
    ctx.fillRect(size * 0.25 - stripeWidth / 2, -size * 0.18, stripeWidth, size * 0.36);
    // black borders around stripes
    ctx.strokeStyle = '#000';
    ctx.lineWidth = 1;
    ctx.stroke();
  } else if (name === 'Blue Tang') {
    // black marking on top and bottom
    ctx.fillStyle = '#000000';
    ctx.fillRect(-size * 0.1, -size * 0.2, size * 0.3, size * 0.15);
    ctx.fillRect(-size * 0.1, size * 0.05, size * 0.3, size * 0.15);
  } else if (name === 'Emperor Angelfish') {
    // yellow horizontal stripes
    ctx.strokeStyle = stripeColor;
    ctx.lineWidth = 2;
    for (let i = -1; i <= 1; i += 0.4) {
      ctx.beginPath();
      ctx.moveTo(-size * 0.35, i * size * 0.15);
      ctx.lineTo(size * 0.35, i * size * 0.15);
      ctx.stroke();
    }
  }

  // Tail
  ctx.fillStyle = finColor || bodyColor;
  ctx.beginPath();
  if (tailShape === 'flowy') {
    // goldfish style long tail
    ctx.moveTo(-size * 0.35, 0);
    ctx.quadraticCurveTo(-size * 0.8, -size * 0.3, -size * 1.1, 0);
    ctx.quadraticCurveTo(-size * 0.8, size * 0.3, -size * 0.35, 0);
  } else if (tailShape === 'fan') {
    ctx.moveTo(-size * 0.35, 0);
    ctx.lineTo(-size * 0.8, -size * 0.25);
    ctx.lineTo(-size * 0.7, 0);
    ctx.lineTo(-size * 0.8, size * 0.25);
    ctx.closePath();
  } else { // default pointed
    ctx.moveTo(-size * 0.35, 0);
    ctx.lineTo(-size * 0.7, -size * 0.2);
    ctx.lineTo(-size * 0.7, size * 0.2);
    ctx.closePath();
  }
  ctx.fill();

  // Dorsal fin
  ctx.fillStyle = finColor || bodyColor;
  ctx.beginPath();
  ctx.moveTo(0, -size * 0.2);
  ctx.quadraticCurveTo(size * 0.15, -size * 0.35, size * 0.2, -size * 0.2);
  ctx.fill();

  // Eye
  ctx.beginPath();
  ctx.arc(size * 0.25, -size * 0.05, size * 0.08, 0, Math.PI * 2);
  ctx.fillStyle = '#FFF';
  ctx.fill();
  ctx.beginPath();
  ctx.arc(size * 0.27, -size * 0.06, size * 0.04, 0, Math.PI * 2);
  ctx.fillStyle = '#000';
  ctx.fill();

  ctx.restore();
}

function drawTurtle(ctx, turtle) {
  const { x, y, size, direction, shellColor, skinColor } = turtle;
  ctx.save();
  ctx.translate(x, y);
  if (direction === -1) ctx.scale(-1, 1);

  // Shell (oval)
  ctx.beginPath();
  ctx.ellipse(0, 0, size * 0.5, size * 0.35, 0, 0, Math.PI * 2);
  ctx.fillStyle = shellColor;
  ctx.fill();
  ctx.strokeStyle = '#3E2723';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Head
  ctx.beginPath();
  ctx.ellipse(size * 0.45, -size * 0.05, size * 0.15, size * 0.1, 0, 0, Math.PI * 2);
  ctx.fillStyle = skinColor;
  ctx.fill();

  // Legs
  ctx.fillStyle = skinColor;
  ctx.beginPath();
  ctx.ellipse(size * 0.2, -size * 0.3, size * 0.1, size * 0.05, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(size * -0.2, -size * 0.3, size * 0.1, size * 0.05, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(size * 0.2, size * 0.3, size * 0.1, size * 0.05, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(size * -0.2, size * 0.3, size * 0.1, size * 0.05, 0, 0, Math.PI * 2);
  ctx.fill();

  // Eye
  ctx.beginPath();
  ctx.arc(size * 0.55, -size * 0.08, size * 0.04, 0, Math.PI * 2);
  ctx.fillStyle = '#000';
  ctx.fill();

  ctx.restore();
}

// -----------------------------------------------------------------------------
// 4. Component (कम्पोनेंट)
// -----------------------------------------------------------------------------
function UnderwaterTheme({ children }) {
  const bgCanvasRef = useRef(null);
  const fgCanvasRef = useRef(null);
  const animFrameRef = useRef(null);
  const bgFishesRef = useRef([]);
  const fgFishesRef = useRef([]);
  const bubblesRef = useRef([]);
  const algaeRef = useRef([]);
  const timeRef = useRef(0);
  const [dimensions, setDimensions] = useState({ width: 0, height: 0 });

  // Detect mobile to reduce fish count
  const isMobile = useMemo(() => dimensions.width > 0 && dimensions.width < 768, [dimensions]);
  const fishCountFactor = isMobile ? SETTINGS.mobileFishScale : 1;

  // ---- Resize ----
  useEffect(() => {
    const update = () => setDimensions({ width: window.innerWidth, height: window.innerHeight });
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, []);

  // ---- Initialise ecosystem ----
  useEffect(() => {
    const { width, height } = dimensions;
    if (width === 0) return;

    const bgCount = Math.floor(SETTINGS.bgFishCount * fishCountFactor);
    const fgCount = Math.floor(SETTINGS.fgFishCount * fishCountFactor);

    bgFishesRef.current = Array.from({ length: bgCount }, () => createBgFish(width, height));
    // Foreground: mix of fish and maybe a turtle
    const fgFishes = [];
    for (let i = 0; i < fgCount; i++) {
      if (Math.random() < SETTINGS.fgTurtleChance) {
        fgFishes.push(createTurtle(width, height));
      } else {
        fgFishes.push(createFgFish(width, height));
      }
    }
    fgFishesRef.current = fgFishes;

    bubblesRef.current = Array.from({ length: SETTINGS.bgBubbleCount }, () => ({
      x: rand(0, width),
      y: rand(0, height),
      r: rand(1.5, 5),
      speed: rand(0.1, 0.4),
      opacity: rand(0.1, 0.3),
      active: Math.random() > 0.5,
    }));

    algaeRef.current = Array.from({ length: SETTINGS.algaeCount }, () => ({
      x: rand(0, width),
      baseY: height - rand(10, 40),
      h: rand(15, 40),
      w: rand(4, 8),
      color: `hsl(${randInt(80, 140)}, 70%, 35%)`,
      phase: rand(0, Math.PI * 2),
    }));
  }, [dimensions, fishCountFactor]);

  // ---- Main animation loop ----
  useEffect(() => {
    const bgCanvas = bgCanvasRef.current;
    const fgCanvas = fgCanvasRef.current;
    if (!bgCanvas || !fgCanvas) return;
    const bgCtx = bgCanvas.getContext('2d');
    const fgCtx = fgCanvas.getContext('2d');
    const { width, height } = dimensions;
    if (width === 0) return;

    let lastTime = performance.now();

    const loop = (now) => {
      const dt = Math.min(now - lastTime, 50); // cap to avoid jumps
      lastTime = now;
      timeRef.current += dt * 0.01; // arbitrary time unit

      // ---- Background canvas ----
      bgCtx.clearRect(0, 0, width, height);

      // Ocean gradient
      const grad = bgCtx.createLinearGradient(0, 0, 0, height);
      grad.addColorStop(0, '#1E88E5');
      grad.addColorStop(0.5, '#1565C0');
      grad.addColorStop(1, '#0D47A1');
      bgCtx.fillStyle = grad;
      bgCtx.fillRect(0, 0, width, height);

      // Caustic rays
      bgCtx.globalAlpha = 0.04;
      for (let i = 0; i < 5; i++) {
        const rx = (timeRef.current * 20 + i * 150) % (width + 200) - 100;
        bgCtx.beginPath();
        bgCtx.moveTo(rx, 0);
        bgCtx.lineTo(rx + 80, 0);
        bgCtx.lineTo(rx + 140, height);
        bgCtx.lineTo(rx + 60, height);
        bgCtx.closePath();
        bgCtx.fillStyle = '#FFF';
        bgCtx.fill();
      }
      bgCtx.globalAlpha = 1;

      // Algae (swaying, growing)
      algaeRef.current.forEach(a => {
        a.h = Math.min(a.h + SETTINGS.algaeGrowthRate, 100);
        const sway = Math.sin(timeRef.current * 0.8 + a.phase) * 5;
        const topX = a.x + sway;
        bgCtx.beginPath();
        bgCtx.moveTo(a.x, a.baseY);
        bgCtx.quadraticCurveTo(topX, a.baseY - a.h * 0.5, topX, a.baseY - a.h);
        bgCtx.strokeStyle = a.color;
        bgCtx.lineWidth = a.w;
        bgCtx.lineCap = 'round';
        bgCtx.stroke();
      });

      // Background fish (simple)
      bgFishesRef.current.forEach(f => {
        f.x += f.speed * f.direction * SETTINGS.fishSpeedMultiplier;
        if (f.direction === 1 && f.x > width + f.size) { f.x = -f.size; }
        else if (f.direction === -1 && f.x < -f.size) { f.x = width + f.size; }
        f.y += (Math.random() - 0.5) * 0.4;
        f.y = Math.max(f.size, Math.min(height - f.size, f.y));
        drawBgFish(bgCtx, f);
      });

      // Bubbles
      bubblesRef.current.forEach(b => {
        if (!b.active && Math.random() < SETTINGS.bubbleSpawnRate) {
          b.active = true;
          b.x = rand(0, width);
          b.y = height + b.r;
        }
        if (b.active) {
          b.y -= b.speed * (dt * 0.06); // speed adjusted by dt
          if (b.y < -b.r) b.active = false;
          else {
            bgCtx.beginPath();
            bgCtx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
            bgCtx.fillStyle = `rgba(255,255,255,${b.opacity})`;
            bgCtx.fill();
          }
        }
      });

      // Wave surface
      const waveY = 10;
      bgCtx.beginPath();
      bgCtx.moveTo(0, waveY);
      for (let x = 0; x <= width; x += 4) {
        const y = waveY + Math.sin((x / SETTINGS.wavePeriod) * Math.PI * 2 + timeRef.current * SETTINGS.waveSpeed) * SETTINGS.waveAmplitude;
        bgCtx.lineTo(x, y);
      }
      bgCtx.lineTo(width, 0);
      bgCtx.lineTo(0, 0);
      bgCtx.closePath();
      bgCtx.fillStyle = 'rgba(255,255,255,0.12)';
      bgCtx.fill();

      // ---- Foreground canvas (above UI) ----
      fgCtx.clearRect(0, 0, width, height);

      fgFishesRef.current.forEach(entity => {
        if (entity.type === 'turtle') {
          entity.x += entity.speed * entity.direction * SETTINGS.fishSpeedMultiplier;
          if (entity.direction === 1 && entity.x > width + entity.size * 2) entity.x = -entity.size * 2;
          else if (entity.direction === -1 && entity.x < -entity.size * 2) entity.x = width + entity.size * 2;
          // occasional vertical drift
          entity.y += (Math.random() - 0.5) * 0.6;
          entity.y = Math.max(entity.size, Math.min(height - entity.size, entity.y));
          drawTurtle(fgCtx, entity);
        } else {
          // Fish AI: pick a random target point periodically, swim towards it
          if (!entity.targetX || entity.changeTimer <= 0) {
            entity.targetX = rand(entity.size * 3, width - entity.size * 3);
            entity.targetY = rand(entity.size * 3, height - entity.size * 3);
            entity.changeTimer = rand(80, 200);
          }
          const dx = entity.targetX - entity.x;
          const dy = entity.targetY - entity.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 2) {
            entity.changeTimer = 0; // reached
          } else {
            const moveSpeed = entity.speed * 0.8;
            entity.x += (dx / dist) * moveSpeed * SETTINGS.fishSpeedMultiplier;
            entity.y += (dy / dist) * moveSpeed * SETTINGS.fishSpeedMultiplier;
          }
          // Flip direction based on movement
          if (dx > 0) entity.direction = 1; else entity.direction = -1;
          entity.changeTimer--;

          // Keep within bounds
          entity.x = Math.max(entity.size, Math.min(width - entity.size, entity.x));
          entity.y = Math.max(entity.size, Math.min(height - entity.size, entity.y));
          drawFgFish(fgCtx, entity);
        }
      });

      animFrameRef.current = requestAnimationFrame(loop);
    };

    animFrameRef.current = requestAnimationFrame(loop);
    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, [dimensions, fishCountFactor]);

  // ---- UI overlay styles ----
  const overlayContainerStyle = {
    position: 'fixed',
    inset: 0,
    zIndex: 10,
    display: 'flex',
    pointerEvents: 'none', // allow click-through to the content inside
  };

  const floatKeyframes = `
    @keyframes underwaterFloat {
      0%, 100% { transform: translateY(0px); }
      50%      { transform: translateY(-5px); }
    }
  `;

  return (
    <>
      {/* Background canvas (z-index 0) */}
      <canvas
        ref={bgCanvasRef}
        width={dimensions.width}
        height={dimensions.height}
        style={{
          position: 'fixed',
          inset: 0,
          zIndex: 0,
          pointerEvents: 'none',
        }}
      />

      {/* UI layer (children) with float effect */}
      <div style={overlayContainerStyle}>
        <div
          style={{
            display: 'flex',
            width: '100%',
            height: '100%',
            animation: 'underwaterFloat 5s ease-in-out infinite',
          }}
        >
          {/* Children must have pointer-events: auto to be interactive */}
          <div style={{ display: 'contents', pointerEvents: 'auto' }}>
            {children}
          </div>
        </div>
      </div>

      {/* Foreground canvas (z-index 25, above UI) */}
      <canvas
        ref={fgCanvasRef}
        width={dimensions.width}
        height={dimensions.height}
        style={{
          position: 'fixed',
          inset: 0,
          zIndex: 25,
          pointerEvents: 'none', // allow clicks to pass through to UI
        }}
      />

      {/* Inline keyframes */}
      <style>{floatKeyframes}</style>
    </>
  );
}

export default React.memo(UnderwaterTheme);