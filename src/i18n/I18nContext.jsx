import { useMemo } from "react";
import { languageToCode } from "../engines/appearanceEngine";
import { useSettingsStore } from "../stores/useSettingsStore";
import { I18nContext } from "./context";
import { translations } from "./translations";

export function I18nProvider({ children }) {
  const language = useSettingsStore((s) => (s.draft ?? s.settings).general.language);
  const lang = languageToCode(language);

  const value = useMemo(() => {
    const dict = translations[lang] ?? translations.en;
    return {
      lang,
      t: (key) => dict[key] ?? translations.en[key] ?? key,
    };
  }, [lang]);

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}
