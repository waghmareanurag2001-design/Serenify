"use client";

import React, { createContext, useContext, useState, ReactNode, useCallback } from 'react';
import en from '@/lib/locales/en.json';

type Translations = { [key: string]: any };

const translations: { [key: string]: Translations } = {
  en,
};

interface TranslationContextType {
  language: string;
  t: (key: string, fallback?: string) => string;
}

const TranslationContext = createContext<TranslationContextType | undefined>(undefined);

export const TranslationProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const language = 'en';

  const t = useCallback((key: string, fallback?: string) => {
    const keys = key.split('.');
    let result = translations[language];
    try {
      for (const k of keys) {
        result = result[k];
      }
      if (typeof result === 'string') {
        return result;
      }
    } catch (error) {
       // Fallback for missing keys
    }
    return fallback ?? key;
  }, [language]);

  return (
    <TranslationContext.Provider value={{ language, t }}>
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
