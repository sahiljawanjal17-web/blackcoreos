import { useEffect } from "react";
import { useAccountStore } from "../stores/useAccountStore";

function resolveMode(mode) {
  if (mode === "system") {
    return window.matchMedia("(prefers-color-scheme: light)").matches
      ? "light"
      : "dark";
  }
  return mode === "light" ? "light" : "dark";
}

export function applyAccountTheme(theme) {
  const root = document.documentElement;
  const resolved = resolveMode(theme.mode);
  root.classList.remove("devcloud-theme-dark", "devcloud-theme-light");
  root.classList.add(
    resolved === "light" ? "devcloud-theme-light" : "devcloud-theme-dark"
  );
  root.dataset.devcloudTheme = theme.mode;
  root.style.setProperty("--account-accent", theme.accentColor ?? "#00bfff");
  root.style.setProperty(
    "--neon-primary",
    theme.accentColor ?? "#00bfff"
  );
}

export function useAccountTheme() {
  const theme = useAccountStore((s) => s.themeDraft ?? s.theme);

  useEffect(() => {
    applyAccountTheme(theme);
  }, [theme]);

  useEffect(() => {
    if (theme.mode !== "system") return undefined;
    const mq = window.matchMedia("(prefers-color-scheme: light)");
    const handler = () => applyAccountTheme(theme);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, [theme]);
}
