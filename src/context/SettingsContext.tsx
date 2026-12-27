import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { Language, Theme, TRANSLATIONS, TranslationKey } from '../i18n/translations';
import { loadHistoryEnabled, saveHistoryEnabled } from '../services/analyzer/scanHistoryStorage';

interface SettingsContextValue {
  language: Language;
  setLanguage: (lang: Language) => void;
  theme: Theme;
  setTheme: (theme: Theme) => void;
  reducedMotion: boolean;
  setReducedMotion: (reduced: boolean) => void;
  historyEnabled: boolean;
  setHistoryEnabled: (enabled: boolean) => void;
  t: (key: TranslationKey) => string;
  isSettingsOpen: boolean;
  setIsSettingsOpen: (open: boolean) => void;
}

const SettingsContext = createContext<SettingsContextValue | undefined>(undefined);

const STORAGE_KEY_LANG = 'juntech_language';
const STORAGE_KEY_THEME = 'juntech_theme';
const STORAGE_KEY_REDUCED_MOTION = 'juntech_reduced_motion';

export const SettingsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<Language>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_LANG);
      if (saved === 'en' || saved === 'id') return saved;
    } catch {
      // Fallback to Indonesian default
    }
    return 'id';
  });

  const [theme, setThemeState] = useState<Theme>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_THEME);
      if (saved === 'light' || saved === 'dark') return saved;
    } catch {
      // Fallback to Slate & Glacier default
    }
    return 'dark';
  });

  const [reducedMotion, setReducedMotionState] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_REDUCED_MOTION);
      if (saved === 'true') return true;
      if (saved === 'false') return false;
      if (typeof window !== 'undefined' && window.matchMedia) {
        return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      }
    } catch {
      // Fallback
    }
    return false;
  });

  const [historyEnabled, setHistoryEnabledState] = useState<boolean>(() => loadHistoryEnabled());
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  // Sync dark class & theme-color meta tag on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }

    const themeMeta = document.querySelector('meta[name="theme-color"]');
    if (themeMeta) {
      themeMeta.setAttribute('content', theme === 'dark' ? '#101820' : '#F5F5F2');
    }

    try {
      localStorage.setItem(STORAGE_KEY_THEME, theme);
    } catch {
      // Ignore storage write error
    }
  }, [theme]);

  // Sync reduced-motion class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (reducedMotion) {
      root.classList.add('reduced-motion');
    } else {
      root.classList.remove('reduced-motion');
    }
    try {
      localStorage.setItem(STORAGE_KEY_REDUCED_MOTION, String(reducedMotion));
    } catch {
      // Ignore storage write error
    }
  }, [reducedMotion]);

  // Sync lang attribute on <html>
  useEffect(() => {
    document.documentElement.lang = language;
    try {
      localStorage.setItem(STORAGE_KEY_LANG, language);
    } catch {
      // Ignore storage write error
    }
  }, [language]);

  const setLanguage = useCallback((lang: Language) => {
    setLanguageState(lang);
  }, []);

  const setTheme = useCallback((nextTheme: Theme) => {
    setThemeState(nextTheme);
  }, []);

  const setReducedMotion = useCallback((reduced: boolean) => {
    setReducedMotionState(reduced);
  }, []);

  const setHistoryEnabled = useCallback((enabled: boolean) => {
    setHistoryEnabledState(enabled);
    saveHistoryEnabled(enabled);
  }, []);

  const t = useCallback(
    (key: TranslationKey): string => {
      return TRANSLATIONS[language][key] ?? TRANSLATIONS.id[key] ?? key;
    },
    [language]
  );

  return (
    <SettingsContext.Provider
      value={{
        language,
        setLanguage,
        theme,
        setTheme,
        reducedMotion,
        setReducedMotion,
        historyEnabled,
        setHistoryEnabled,
        t,
        isSettingsOpen,
        setIsSettingsOpen,
      }}
    >
      {children}
    </SettingsContext.Provider>
  );
};

export const useSettings = (): SettingsContextValue => {
  const context = useContext(SettingsContext);
  if (!context) {
    throw new Error('useSettings must be used within a SettingsProvider');
  }
  return context;
};
