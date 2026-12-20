import { createContext, createElement, useContext, useEffect, useState, useCallback } from 'react';
import en from '../translations/en.json';
import te from '../translations/te.json';
import hi from '../translations/hi.json';
import { loadPreferences, savePreferences } from '../services/api.js';

const TRANSLATIONS = { en, te, hi };
const LanguageContext = createContext(null);

export const LANGUAGE_OPTIONS = [
  { code: 'en', label: 'English', nativeLabel: 'English' },
  { code: 'te', label: 'Telugu', nativeLabel: 'తెలుగు' },
  { code: 'hi', label: 'Hindi', nativeLabel: 'हिन्दी' },
];

export function LanguageProvider({ children }) {
  const [language, setLanguageState] = useState('en');

  useEffect(() => {
    let active = true;
    loadPreferences().then((prefs) => {
      if (active && prefs?.preferred_language && TRANSLATIONS[prefs.preferred_language]) {
        setLanguageState(prefs.preferred_language);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const setLanguage = useCallback((lang) => {
    const valid = TRANSLATIONS[lang] ? lang : 'en';
    setLanguageState(valid);
    document.documentElement.lang = valid;
    savePreferences({ preferred_language: valid });
  }, []);

  const t = TRANSLATIONS[language] || en;

  return createElement(
    LanguageContext.Provider,
    { value: { language, setLanguage, t, options: LANGUAGE_OPTIONS } },
    children
  );
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    return {
      language: 'en',
      setLanguage: () => {},
      t: en,
      options: LANGUAGE_OPTIONS,
    };
  }
  return ctx;
}
