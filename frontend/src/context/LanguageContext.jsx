import { createContext, useContext, useEffect, useState } from "react";
import { translations, codeFromName } from "../i18n/translations";
import { phase4 } from "../i18n/phase4";
import { phase5 } from "../i18n/phase5";
import { phase6 } from "../i18n/phase6";
import { phase7 } from "../i18n/phase7";
import { phase8 } from "../i18n/phase8";
import { phase9 } from "../i18n/phase9";
import { useAuth } from "./AuthContext";

const KEY = "agriconnect_lang";
const LanguageContext = createContext(null);

// Combine the base translations with each phase's translations.
const dictionary = Object.fromEntries(
  Object.keys(translations).map((code) => [
    code,
    {
      ...translations[code],
      ...(phase4[code] || {}),
      ...(phase5[code] || {}),
      ...(phase6[code] || {}),
      ...(phase7[code] || {}),
      ...(phase8[code] || {}),
      ...(phase9[code] || {}),
    },
  ])
);

function readLang() {
  try {
    const saved = localStorage.getItem(KEY);
    return dictionary[saved] ? saved : "en";
  } catch {
    return "en";
  }
}

export function LanguageProvider({ children }) {
  const { user } = useAuth();
  const [lang, setLangState] = useState(readLang);

  const setLang = (code) => {
    setLangState(code);
    try {
      localStorage.setItem(KEY, code);
    } catch {
      // Storage unavailable; language still changes for this session.
    }
  };

  // When someone logs in, use the language saved on their account.
  useEffect(() => {
    if (user?.language) setLang(codeFromName(user.language));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id]);

  const t = (key) => dictionary[lang]?.[key] ?? dictionary.en[key] ?? key;

  return (
    <LanguageContext.Provider value={{ lang, setLang, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLang() {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error("useLang must be used inside LanguageProvider");
  return ctx;
}