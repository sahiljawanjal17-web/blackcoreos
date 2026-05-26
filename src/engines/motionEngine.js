/**
 * Unified cinematic motion engine — merges General + Appearance motion controls.
 */
export function computeMotionProfile(general, appearance) {
  const perf = general.performanceMode;
  const reduce =
    general.motionReduction || !general.animations || general.accessibility;
  const cinematic = general.cinematicMotion && !perf && !reduce;

  let animSpeed = appearance.animationSpeed ?? 1;
  let transitionSpeed = appearance.transitionSpeed ?? 1;
  let hover =
    ((general.hoverIntensity ?? 100) / 100) *
    ((appearance.hoverIntensity ?? 100) / 100);
  let cursorGlow = (general.cursorGlowIntensity ?? 80) / 100;
  let blurScale = 1;
  let glowScale = 1;

  if (perf) {
    animSpeed = Math.min(animSpeed, 0.85);
    transitionSpeed = Math.min(transitionSpeed, 0.8);
    hover *= 0.45;
    cursorGlow *= 0.35;
    blurScale = 0.5;
    glowScale = 0.4;
  }

  if (reduce) {
    animSpeed = 0.01;
    transitionSpeed = 0.01;
    hover *= 0.2;
    cursorGlow *= 0.25;
    blurScale = 0.35;
    glowScale = 0.25;
  }

  if (cinematic) {
    animSpeed = Math.min(animSpeed * 1.15, 1.5);
    transitionSpeed = Math.min(transitionSpeed * 1.1, 1.4);
    hover = Math.min(hover * 1.2, 1.6);
  }

  if (general.accessibilityReducedFlash) {
    glowScale *= 0.6;
    animSpeed = Math.min(animSpeed, 0.9);
  }

  return {
    animSpeed,
    transitionSpeed,
    hoverIntensity: hover,
    cursorGlow,
    blurScale,
    glowScale,
    reduceMotion: reduce,
    cinematic,
    smoothScroll: general.smoothScrolling && !reduce,
    startupEnabled: general.startupAnimation && !reduce,
  };
}

export function applyMotionEngine(root, general, appearance) {
  const m = computeMotionProfile(general, appearance);

  root.style.setProperty("--motion-anim-speed", String(m.animSpeed));
  root.style.setProperty("--motion-transition-speed", String(m.transitionSpeed));
  root.style.setProperty("--motion-hover", String(m.hoverIntensity));
  root.style.setProperty("--motion-cursor-glow", String(m.cursorGlow));
  root.style.setProperty("--motion-blur-scale", String(m.blurScale));
  root.style.setProperty("--motion-glow-scale", String(m.glowScale));

  root.classList.toggle("motion-cinematic", m.cinematic);
  root.classList.toggle("motion-reduced", m.reduceMotion);
  root.classList.toggle("skip-startup", !m.startupEnabled);
  root.style.scrollBehavior = m.smoothScroll ? "smooth" : "auto";

  return m;
}
