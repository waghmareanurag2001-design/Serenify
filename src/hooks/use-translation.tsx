"use client";

import React, { createContext, useContext, useState, ReactNode, useCallback, useEffect } from 'react';
import en from '@/lib/locales/en.json';
import hi from '@/lib/locales/hi.json';
import mr from '@/lib/locales/mr.json';
import { useUser, useFirestore } from '@/firebase';
import { doc, getDoc } from 'firebase/firestore';

type Translations = { [key: string]: any };

const translations: { [key: string]: Translations } = {
  en,
  hi,
  mr,
};

const supportedLanguages = ['en', 'hi', 'mr'];
const DEFAULT_LANGUAGE = 'en';

interface TranslationContextType {
  language: string;
  setLanguage: (language: string) => void;
  t: (key: string, fallback?: string) => string;
}

const TranslationContext = createContext<TranslationContextType | undefined>(undefined);

export const TranslationProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<string>(DEFAULT_LANGUAGE);
  const [isLoaded, setIsLoaded] = useState(false);
  const { user } = useUser();
  const firestore = useFirestore();

  useEffect(() => {
    const fetchUserLanguage = async () => {
      let preferredLang = localStorage.getItem('language');

      if (user && firestore) {
        const userProfileRef = doc(firestore, "users", user.uid, "user_profile", user.uid);
        try {
          const docSnap = await getDoc(userProfileRef);
          if (docSnap.exists() && docSnap.data()?.language) {
            preferredLang = docSnap.data().language;
          }
        } catch (error) {
          console.error("Error fetching user language from Firestore:", error);
        }
      }

      if (preferredLang && supportedLanguages.includes(preferredLang)) {
        setLanguageState(preferredLang);
      }
      setIsLoaded(true);
    };

    fetchUserLanguage();
  }, [user, firestore]);

  const setLanguage = useCallback((lang: string) => {
    if (supportedLanguages.includes(lang)) {
      setLanguageState(lang);
      localStorage.setItem('language', lang);
    }
  }, []);

  const t = useCallback((key: string, fallback?: string): string => {
    const keys = key.split('.');
    let result = translations[language];
    try {
      for (const k of keys) {
        if (result && typeof result === 'object' && k in result) {
          result = result[k];
        } else {
          throw new Error('Key not found');
        }
      }
      if (typeof result === 'string') {
        return result;
      }
    } catch (error) {
      // Key not found, try fallback
    }

    // Try default language as a fallback
    let defaultLangResult = translations[DEFAULT_LANGUAGE];
     try {
      for (const k of keys) {
         if (defaultLangResult && typeof defaultLangResult === 'object' && k in defaultLangResult) {
          defaultLangResult = defaultLangResult[k];
        } else {
          throw new Error('Key not found in default');
        }
      }
       if (typeof defaultLangResult === 'string') {
        return defaultLangResult;
      }
    } catch (error) {
       // Key not found in default language either
    }

    return fallback ?? key;
  }, [language]);
  
  if (!isLoaded) {
    return null; // Or a loading spinner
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
