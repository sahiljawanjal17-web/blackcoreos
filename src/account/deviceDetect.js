export function detectBrowser() {
  const ua = navigator.userAgent;
  if (ua.includes("Edg/")) return "Edge";
  if (ua.includes("Chrome/") && !ua.includes("Edg/")) return "Chrome";
  if (ua.includes("Firefox/")) return "Firefox";
  if (ua.includes("Safari/") && !ua.includes("Chrome/")) return "Safari";
  return "Browser";
}

export function detectOS() {
  const ua = navigator.userAgent;
  if (ua.includes("Windows")) return "Windows";
  if (ua.includes("Mac OS")) return "macOS";
  if (ua.includes("Linux")) return "Linux";
  if (/Android/i.test(ua)) return "Android";
  if (/iPhone|iPad|iPod/i.test(ua)) return "iOS";
  return "Unknown OS";
}

export function buildCurrentSession() {
  const browser = detectBrowser();
  const os = detectOS();
  return {
    id: crypto.randomUUID(),
    deviceName: `${os} — ${browser}`,
    browser,
    os,
    location: "Local Network",
    lastActive: new Date().toISOString(),
    current: true,
  };
}
