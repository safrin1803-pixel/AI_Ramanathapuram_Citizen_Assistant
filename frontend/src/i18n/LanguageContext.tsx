import React, { createContext, useContext, useState, useEffect } from 'react';
import { translations, Translations } from './translations';

export type InterfaceLang = 'ta' | 'en';
export type ResponseLangMode = 'match_input' | 'ta' | 'en' | 'interface';
export type VoiceInputLang = 'ta-IN' | 'en-IN' | 'en-US';

interface LanguageContextType {
  interfaceLanguage: InterfaceLang;
  setInterfaceLanguage: (lang: InterfaceLang) => void;
  responseLanguageMode: ResponseLangMode;
  setResponseLanguageMode: (mode: ResponseLangMode) => void;
  voiceInputLanguage: VoiceInputLang;
  setVoiceInputLanguage: (lang: VoiceInputLang) => void;
  autoReadAloud: boolean;
  setAutoReadAloud: (val: boolean) => void;
  t: Translations;
  isTamil: boolean;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [interfaceLanguage, setInterfaceLanguageState] = useState<InterfaceLang>(() => {
    const saved = localStorage.getItem('rmd_interface_lang');
    return (saved === 'en' ? 'en' : 'ta'); // Tamil by default
  });

  const [responseLanguageMode, setResponseLanguageModeState] = useState<ResponseLangMode>(() => {
    const saved = localStorage.getItem('rmd_response_mode');
    return (saved as ResponseLangMode) || 'match_input';
  });

  const [voiceInputLanguage, setVoiceInputLanguageState] = useState<VoiceInputLang>(() => {
    const saved = localStorage.getItem('rmd_voice_lang');
    return (saved as VoiceInputLang) || 'ta-IN';
  });

  const [autoReadAloud, setAutoReadAloudState] = useState<boolean>(() => {
    return localStorage.getItem('rmd_auto_read') === 'true';
  });

  const setInterfaceLanguage = (lang: InterfaceLang) => {
    setInterfaceLanguageState(lang);
    localStorage.setItem('rmd_interface_lang', lang);
    document.documentElement.lang = lang;
  };

  const setResponseLanguageMode = (mode: ResponseLangMode) => {
    setResponseLanguageModeState(mode);
    localStorage.setItem('rmd_response_mode', mode);
  };

  const setVoiceInputLanguage = (lang: VoiceInputLang) => {
    setVoiceInputLanguageState(lang);
    localStorage.setItem('rmd_voice_lang', lang);
  };

  const setAutoReadAloud = (val: boolean) => {
    setAutoReadAloudState(val);
    localStorage.setItem('rmd_auto_read', String(val));
  };

  useEffect(() => {
    document.documentElement.lang = interfaceLanguage;
  }, [interfaceLanguage]);

  const value: LanguageContextType = {
    interfaceLanguage,
    setInterfaceLanguage,
    responseLanguageMode,
    setResponseLanguageMode,
    voiceInputLanguage,
    setVoiceInputLanguage,
    autoReadAloud,
    setAutoReadAloud,
    t: translations[interfaceLanguage],
    isTamil: interfaceLanguage === 'ta'
  };

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = (): LanguageContextType => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};
