"use client";

import React, { createContext, useContext, useState, ReactNode, useCallback, useEffect } from 'react';
import en from '@/lib/locales/en.json';
import es from '@/lib/locales/es.json';
import fr from '@/lib/locales/fr.json';
import de from '@/lib/locales/de.json';
import ja from '@/lib/locales/ja.json';
import hi from '@/lib/locales/hi.json';
import mr from '@/lib/locales/mr.json';

type Translations = { [key: string]: any };

const translations: { [key: string]: Translations } = {
  en,
  es,
  fr,
  de,
  ja,
  hi,
  mr
};

interface TranslationContextType {
  language: string;
  setLanguage: (language: string) => void;
  t: (key: string, fallback?: string) => string;
}

const TranslationContext = createContext<TranslationContextType | undefined>(undefined);

// Helper function to safely get from localStorage
const getLanguageFromStorage = (): string => {
    // This function should only run on the client
    if (typeof window === 'undefined') {
        return 'en';
    }
    try {
        const storedLang = localStorage.getItem('appLanguage');
        return storedLang && translations[storedLang] ? storedLang : 'en';
    } catch (error) {
        return 'en'; // Default to 'en' if localStorage is not available
    }
};

export const TranslationProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  // Start with a default language ('en') and don't access localStorage on the server.
  const [language, setLanguageState] = useState('en');
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
    // After the component has mounted on the client, read the language from localStorage.
    setLanguageState(getLanguageFromStorage());
  }, []);

  const setLanguage = (lang: string) => {
    if (translations[lang]) {
      try {
        localStorage.setItem('appLanguage', lang);
      } catch (error) {
        console.warn("Could not save language to localStorage", error);
      }
      setLanguageState(lang);
    } else {
      console.warn(`Language '${lang}' not found. Falling back to English.`);
      try {
        localStorage.setItem('appLanguage', 'en');
      } catch (error) {
        console.warn("Could not save language to localStorage", error);
      }
      setLanguageState('en');
    }
  };

  const t = useCallback((key: string, fallback?: string) => {
    const keys = key.split('.');
    let result = translations[language] || translations.en;
    try {
      for (const k of keys) {
        result = result[k];
      }
      if (typeof result === 'string') {
        return result;
      }
    } catch (error) {
      // Fallback to English if key not found in current language
      let enResult = translations.en;
      try {
        for (const k of keys) {
          enResult = enResult[k];
        }
        if (typeof enResult === 'string') {
          return enResult;
        }
      } catch (e) {
        // Do nothing, just return key or fallback
      }
    }
    return fallback ?? key;
  }, [language]);

  // To prevent hydration mismatch, we can render a loading state or nothing on the server
  // and until the client has mounted and determined the correct language.
  if (!isMounted) {
    // Returning null or a loading spinner until the client has mounted and set the language.
    // This ensures the server render and initial client render are identical.
    return null;
  }

  return (
    <TranslationContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </TranslationContext.Provider>
  );
};

export const useTranslation = () => {
  const context = useContext(TranslationContext);
  if (context === undefined) {
    throw new Error('useTranslation must be used within a TranslationProvider');
  }
  return context;
};
